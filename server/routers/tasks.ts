import { z } from "zod";
import { router, protectedProcedure } from "../_core/trpc";
import { getDb } from "../db";
import { tasks } from "../../drizzle/schema";
import { eq, and, desc } from "drizzle-orm";

export const tasksRouter = router({
  // 모든 할 일 가져오기
  getAll: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    const userTasks = await db
      .select()
      .from(tasks)
      .where(eq(tasks.userId, ctx.user.id))
      .orderBy(desc(tasks.createdAt));
    
    return userTasks;
  }),

  // 할 일 추가
  create: protectedProcedure
    .input(
      z.object({
        title: z.string().min(1),
        description: z.string().optional(),
        priority: z.enum(["low", "medium", "high"]).default("medium"),
        dueDate: z.string().optional(),
        projectId: z.number().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      await db
        .insert(tasks)
        .values({
          userId: ctx.user.id,
          title: input.title,
          description: input.description,
          priority: input.priority,
          dueDate: input.dueDate ? new Date(input.dueDate) : null,
          projectId: input.projectId,
          completed: false,
        });

      // 방금 삽입한 항목 조회 (가장 최근에 생성된 항목)
      const [task] = await db
        .select()
        .from(tasks)
        .where(eq(tasks.userId, ctx.user.id))
        .orderBy(desc(tasks.createdAt))
        .limit(1);

      return task;
    }),

  // 할 일 완료 상태 토글
  toggleComplete: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      // 먼저 현재 상태 확인
      const [currentTask] = await db
        .select()
        .from(tasks)
        .where(and(eq(tasks.id, input.id), eq(tasks.userId, ctx.user.id)))
        .limit(1);

      if (!currentTask) {
        throw new Error("Task not found");
      }

      // 상태 토글
      await db
        .update(tasks)
        .set({ completed: !currentTask.completed })
        .where(and(eq(tasks.id, input.id), eq(tasks.userId, ctx.user.id)));

      // 업데이트된 데이터 다시 조회
      const [updatedTask] = await db
        .select()
        .from(tasks)
        .where(eq(tasks.id, input.id))
        .limit(1);

      return updatedTask;
    }),

  // 할 일 삭제
  delete: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      await db
        .delete(tasks)
        .where(and(eq(tasks.id, input.id), eq(tasks.userId, ctx.user.id)));

      return { success: true, id: input.id };
    }),

  // 할 일 업데이트
  update: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        title: z.string().min(1).optional(),
        priority: z.enum(["low", "medium", "high"]).optional(),
        dueDate: z.string().optional(),
        projectId: z.number().optional(),
        completed: z.boolean().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const { id, ...updateData } = input;

      // dueDate를 Date 객체로 변환
      const updateValues: any = { ...updateData };
      if (updateData.dueDate) {
        updateValues.dueDate = new Date(updateData.dueDate);
      }

      await db
        .update(tasks)
        .set(updateValues)
        .where(and(eq(tasks.id, id), eq(tasks.userId, ctx.user.id)));

      // 업데이트된 데이터 다시 조회
      const [updatedTask] = await db
        .select()
        .from(tasks)
        .where(eq(tasks.id, id))
        .limit(1);

      if (!updatedTask) {
        throw new Error("Task not found");
      }

      return updatedTask;
    }),
});
