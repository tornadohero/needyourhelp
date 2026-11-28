import { Inject, Injectable } from '@nestjs/common';

import { PrismaService } from '../../../infrastructure/prisma/prisma.service';
import { PAID_ORDER_STATUSES, type PaidOrderLookup } from '../domain/paid-order-lookup';

/**
 * A paid order is a fact established by the payment module, never by a chat
 * client: an `INITIATED` payment or a `PENDING_PAYMENT` order does not unlock
 * anything. Refunded and cancelled orders do not count either.
 */
@Injectable()
export class PrismaPaidOrderLookup implements PaidOrderLookup {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  async hasPaidOrder(buyerUserId: string, providerUserId: string): Promise<boolean> {
    const paid = await this.prisma.order.findFirst({
      where: {
        buyerUserId,
        provider: { is: { userId: providerUserId } },
        status: { in: [...PAID_ORDER_STATUSES] },
        payments: { some: { status: 'SUCCEEDED' } },
      },
      select: { id: true },
    });
    return paid !== null;
  }
}
