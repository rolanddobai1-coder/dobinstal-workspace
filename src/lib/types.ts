import type { Prisma } from "@prisma/client";

export type ProjectWithDetails = Prisma.ProjectGetPayload<{
  include: {
    status: true;
    workCategories: { include: { option: true } };
    materialLists: { include: { items: { include: { product: true; unit: true } } } };
    siteVisits: { include: { type: true } };
    payments: { include: { method: true } };
    attachments: { include: { category: true } };
  };
}>;

export type CustomerWithDetails = Prisma.CustomerGetPayload<{
  include: {
    phones: true;
    status: true;
    acquisitionSource: true;
    projects: {
      include: {
        status: true;
        workCategories: { include: { option: true } };
        materialLists: { include: { items: { include: { product: true; unit: true } } } };
        siteVisits: { include: { type: true } };
        payments: { include: { method: true } };
        attachments: { include: { category: true } };
      };
    };
    tasks: { include: { priority: true; customer: true; project: true; subtasks: true } };
    notes: true;
    activities: true;
    attachments: { include: { category: true } };
  };
}>;

export type AttachmentWithCategory = Prisma.AttachmentGetPayload<{
  include: { category: true };
}>;

export type TaskWithRelations = Prisma.TaskGetPayload<{
  include: { priority: true; customer: true; project: true; subtasks: true };
}>;

export type MaterialListWithItems = Prisma.MaterialListGetPayload<{
  include: { items: { include: { product: true; unit: true } } };
}>;

export type MaterialListItemWithRelations = Prisma.MaterialListItemGetPayload<{
  include: { product: true; unit: true };
}>;
