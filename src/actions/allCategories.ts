"use server";

import { prisma } from "@/lib/prisma";

export const fetchAllCategories = async () => await prisma.category.findMany();
