"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function getEntries() {
    try {
        return await prisma.entry.findMany({
            orderBy: {
                createdAt: "desc",
            },
        });
    } catch (error) {
        console.error("Failed to fetch entries:", error);
        return [];
    }
}

export async function createEntry(name: string, subject: string, message: string) {
    try {
        await prisma.entry.create({
            data: {
                name,
                subject,
                message,
            },
        });
        revalidatePath("/");
        return { success: true };
    } catch (error) {
        console.error("Failed to create entry:", error);
        return { error: "Failed to create entry" };
    }
}

export async function deleteEntry(id: string) {
    try {
        await prisma.entry.delete({
            where: { id },
        });
        revalidatePath("/");
        return { success: true };
    } catch (error) {
        console.error("Failed to delete entry:", error);
        return { error: "Failed to delete entry" };
    }
}
