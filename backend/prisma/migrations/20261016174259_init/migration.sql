-- CreateTable
CREATE TABLE "Task" (
    "id" SERIAL NOT NULL,
    "title" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'À faire',

    CONSTRAINT "Task_pkey" PRIMARY KEY ("id")
);
