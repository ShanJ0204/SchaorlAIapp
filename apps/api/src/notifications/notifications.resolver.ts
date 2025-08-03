import { Resolver, Query, Mutation, Args, Context, Int } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { Notification } from './notification.entity';
import { NotificationsService } from './notifications.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Resolver(() => Notification)
export class NotificationsResolver {
  constructor(private notificationsService: NotificationsService) {}

  @Query(() => [Notification])
  @UseGuards(JwtAuthGuard)
  async notifications(
    @Context() context,
    @Args('unreadOnly', { type: () => Boolean, nullable: true, defaultValue: false }) unreadOnly: boolean,
  ): Promise<Notification[]> {
    const userId = context.req.user.sub;
    return this.notificationsService.findByStudentId(userId, unreadOnly);
  }

  @Query(() => Int)
  @UseGuards(JwtAuthGuard)
  async unreadNotificationCount(@Context() context): Promise<number> {
    const userId = context.req.user.sub;
    return this.notificationsService.getUnreadCount(userId);
  }

  @Mutation(() => Notification)
  @UseGuards(JwtAuthGuard)
  async markNotificationAsRead(@Args('id') id: string): Promise<Notification> {
    return this.notificationsService.markAsRead(id);
  }

  @Mutation(() => Boolean)
  @UseGuards(JwtAuthGuard)
  async markAllNotificationsAsRead(@Context() context): Promise<boolean> {
    const userId = context.req.user.sub;
    await this.notificationsService.markAllAsRead(userId);
    return true;
  }
}