import { Inject, Injectable } from '@nestjs/common';
import type {
  AdminDemandPage,
  CreateDemandInput,
  DemandPage,
  DemandQuery,
  DemandStatus,
  TutoringDemand,
} from '../domain/demand.model';
import type { DemandRepository } from '../domain/demand.repository';
import { PrismaService } from '../../../infrastructure/prisma/prisma.service';

/** Prisma adapter for {@link DemandRepository}. */
@Injectable()
export class PrismaDemandRepository implements DemandRepository {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  async create(input: CreateDemandInput): Promise<TutoringDemand> {
    const row = await this.prisma.tutoringDemand.create({
      data: {
        parentUserId: input.parentUserId,
        cityCode: input.cityCode,
        district: input.district,
        gradeBand: input.gradeBand,
        gradeCode: input.gradeCode,
        subjectCode: input.subjectCode,
        description: input.description,
        reviewDueAt: input.reviewDueAt,
      },
    });
    return mapDemand(row);
  }

  async findById(id: string): Promise<TutoringDemand | null> {
    const row = await this.prisma.tutoringDemand.findFirst({ where: { id, deletedAt: null } });
    return row ? mapDemand(row) : null;
  }

  async listMine(userId: string, query: DemandQuery): Promise<DemandPage> {
    const where = { parentUserId: userId, deletedAt: null };
    const [total, rows] = await Promise.all([
      this.prisma.tutoringDemand.count({ where }),
      this.prisma.tutoringDemand.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (query.page - 1) * query.pageSize,
        take: query.pageSize,
      }),
    ]);
    return { items: rows.map(mapDemand), total, page: query.page, pageSize: query.pageSize };
  }

  async listPublished(query: DemandQuery): Promise<DemandPage> {
    const where = {
      status: 'APPROVED' as const,
      deletedAt: null,
      ...(query.cityCode ? { cityCode: query.cityCode } : {}),
      ...(query.gradeBand ? { gradeBand: query.gradeBand } : {}),
      ...(query.subjectCode ? { subjectCode: query.subjectCode } : {}),
    };
    const [total, rows] = await Promise.all([
      this.prisma.tutoringDemand.count({ where }),
      this.prisma.tutoringDemand.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (query.page - 1) * query.pageSize,
        take: query.pageSize,
      }),
    ]);
    return { items: rows.map(mapDemand), total, page: query.page, pageSize: query.pageSize };
  }

  async listQueue(query: DemandQuery & { status?: DemandStatus }): Promise<AdminDemandPage> {
    const where = {
      deletedAt: null,
      ...(query.status ? { status: query.status } : {}),
    };
    const [total, rows] = await Promise.all([
      this.prisma.tutoringDemand.count({ where }),
      this.prisma.tutoringDemand.findMany({
        where,
        include: { parent: { select: { displayName: true } } },
        orderBy: [{ reviewDueAt: 'asc' }, { createdAt: 'desc' }],
        skip: (query.page - 1) * query.pageSize,
        take: query.pageSize,
      }),
    ]);
    return {
      items: rows.map((row) => ({ ...mapDemand(row), parentDisplayName: row.parent.displayName })),
      total,
      page: query.page,
      pageSize: query.pageSize,
    };
  }

  async setReview(
    id: string,
    input: {
      status: Extract<DemandStatus, 'APPROVED' | 'REJECTED'>;
      reasonCode: string;
      note: string | null;
      reviewedAt: Date;
    },
  ): Promise<TutoringDemand> {
    const row = await this.prisma.tutoringDemand.update({
      where: { id },
      data: {
        status: input.status,
        reviewReasonCode: input.reasonCode,
        reviewNote: input.note,
        reviewedAt: input.reviewedAt,
      },
    });
    return mapDemand(row);
  }
}

type DemandRow = {
  id: string;
  parentUserId: string;
  cityCode: string;
  district: string;
  gradeBand: TutoringDemand['gradeBand'];
  gradeCode: string;
  subjectCode: string;
  description: string;
  status: TutoringDemand['status'];
  reviewDueAt: Date;
  reviewReasonCode: string | null;
  reviewNote: string | null;
  reviewedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
};

function mapDemand(row: DemandRow): TutoringDemand {
  return {
    id: row.id,
    parentUserId: row.parentUserId,
    cityCode: row.cityCode,
    district: row.district,
    gradeBand: row.gradeBand,
    gradeCode: row.gradeCode as TutoringDemand['gradeCode'],
    subjectCode: row.subjectCode,
    description: row.description,
    status: row.status,
    reviewDueAt: row.reviewDueAt,
    reviewReasonCode: row.reviewReasonCode,
    reviewNote: row.reviewNote,
    reviewedAt: row.reviewedAt,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    deletedAt: row.deletedAt,
  };
}
