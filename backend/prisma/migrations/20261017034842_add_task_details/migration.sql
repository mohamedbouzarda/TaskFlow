-- AlterTable
ALTER TABLE "Task" ADD COLUMN     "dueDate" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "priority" TEXT NOT NULL DEFAULT 'Moyenne';
