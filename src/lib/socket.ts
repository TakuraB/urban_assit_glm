import { Server } from 'socket.io';
import { db } from './db';

interface UserSocket {
  userId: string;
  socketId: string;
}

interface MessageData {
  bookingId: string;
  content: string;
  senderId: string;
  receiverId: string;
}

// Store active users and their socket IDs
const activeUsers = new Map<string, string>(); // userId -> socketId

export const setupSocket = (io: Server) => {
  io.on('connection', (socket) => {
    console.log('Client connected:', socket.id);

    // Handle user authentication and registration
    socket.on('authenticate', async ({ userId, token }: { userId: string; token: string }) => {
      try {
        // Here you would validate the token with NextAuth
        // For now, we'll just register the user
        activeUsers.set(userId, socket.id);
        socket.userId = userId;
        
        console.log(`User ${userId} authenticated with socket ${socket.id}`);
        
        // Join rooms for user's bookings
        const userBookings = await db.booking.findMany({
          where: {
            OR: [
              { userId: userId },
              { runnerId: userId }
            ]
          },
          select: { id: true }
        });

        userBookings.forEach(booking => {
          socket.join(`booking_${booking.id}`);
        });

        socket.emit('authenticated', { success: true });
      } catch (error) {
        console.error('Authentication error:', error);
        socket.emit('authenticated', { success: false, error: 'Authentication failed' });
      }
    });

    // Handle sending messages
    socket.on('send_message', async (data: MessageData) => {
      try {
        const { bookingId, content, senderId, receiverId } = data;

        // Validate that the sender is part of this booking
        const booking = await db.booking.findFirst({
          where: {
            id: bookingId,
            OR: [
              { userId: senderId },
              { runnerId: senderId }
            ]
          }
        });

        if (!booking) {
          socket.emit('error', { message: 'Booking not found or access denied' });
          return;
        }

        // Save message to database
        const message = await db.message.create({
          data: {
            bookingId,
            senderId,
            receiverId,
            content,
            isRead: false
          },
          include: {
            sender: {
              select: {
                id: true,
                name: true,
                avatar: true
              }
            }
          }
        });

        // Broadcast message to both users in the booking room
        io.to(`booking_${bookingId}`).emit('new_message', {
          id: message.id,
          bookingId: message.bookingId,
          content: message.content,
          sender: message.sender,
          createdAt: message.createdAt,
          isRead: message.isRead
        });

        // Send notification to receiver if they're online
        const receiverSocketId = activeUsers.get(receiverId);
        if (receiverSocketId) {
          io.to(receiverSocketId).emit('notification', {
            type: 'new_message',
            message: `New message from ${message.sender.name}`,
            bookingId,
            senderId: message.sender.id
          });
        }

        console.log(`Message sent in booking ${bookingId} from ${senderId} to ${receiverId}`);
      } catch (error) {
        console.error('Message sending error:', error);
        socket.emit('error', { message: 'Failed to send message' });
      }
    });

    // Handle marking messages as read
    socket.on('mark_read', async ({ messageIds, userId }: { messageIds: string[]; userId: string }) => {
      try {
        await db.message.updateMany({
          where: {
            id: { in: messageIds },
            receiverId: userId
          },
          data: { isRead: true }
        });

        socket.emit('messages_marked_read', { messageIds });
        console.log(`Messages marked as read for user ${userId}`);
      } catch (error) {
        console.error('Mark read error:', error);
        socket.emit('error', { message: 'Failed to mark messages as read' });
      }
    });

    // Handle typing indicators
    socket.on('typing', ({ bookingId, userId, isTyping }: { bookingId: string; userId: string; isTyping: boolean }) => {
      socket.to(`booking_${bookingId}`).emit('user_typing', { userId, isTyping });
    });

    // Handle joining booking rooms
    socket.on('join_booking', (bookingId: string) => {
      socket.join(`booking_${bookingId}`);
      console.log(`Socket ${socket.id} joined booking room ${bookingId}`);
    });

    // Handle leaving booking rooms
    socket.on('leave_booking', (bookingId: string) => {
      socket.leave(`booking_${bookingId}`);
      console.log(`Socket ${socket.id} left booking room ${bookingId}`);
    });

    // Handle disconnect
    socket.on('disconnect', () => {
      if (socket.userId) {
        activeUsers.delete(socket.userId);
        console.log(`User ${socket.userId} disconnected`);
      }
      console.log('Client disconnected:', socket.id);
    });

    // Send welcome message
    socket.emit('connected', {
      message: 'Connected to Urban Assist messaging',
      timestamp: new Date().toISOString()
    });
  });
};

// Helper function to send notifications
export const sendNotification = (io: Server, userId: string, notification: any) => {
  const socketId = activeUsers.get(userId);
  if (socketId) {
    io.to(socketId).emit('notification', notification);
  }
};

// Helper function to get online status
export const isUserOnline = (userId: string): boolean => {
  return activeUsers.has(userId);
};