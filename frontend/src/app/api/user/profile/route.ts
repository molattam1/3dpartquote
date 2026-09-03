import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const profileUpdateSchema = z.object({
  name: z.string().min(1, "Name is required"),
  phone: z.string().optional(),
  company: z.string().optional(),
  addressCity: z.string().optional(),
  addressArea: z.string().optional(),
  addressStreet: z.string().optional(),
  addressBuilding: z.string().optional(),
  addressFloor: z.string().optional(),
  addressApartment: z.string().optional(),
});

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        name: true,
        phone: true,
        company: true,
        addressCity: true,
        addressArea: true,
        addressStreet: true,
        addressBuilding: true,
        addressFloor: true,
        addressApartment: true,
        isStudent: true,
        studentIdKey: true,
      },
    });

    if (!user) {
      return NextResponse.json(
        { message: "User not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      ...user,
      hasStudentPending: !!user?.studentIdKey && !user?.isStudent,
    });
  } catch (error) {
    console.error("Profile fetch error:", error);
    return NextResponse.json(
      { message: "Failed to fetch profile" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json();

    const validation = profileUpdateSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { message: validation.error.issues[0].message },
        { status: 400 }
      );
    }

    const {
      name,
      phone,
      company,
      addressCity,
      addressArea,
      addressStreet,
      addressBuilding,
      addressFloor,
      addressApartment,
    } = validation.data;

    const updatedUser = await prisma.user.update({
      where: { id: session.user.id },
      data: {
        name,
        phone: phone || null,
        company: company || null,
        addressCity: addressCity || null,
        addressArea: addressArea || null,
        addressStreet: addressStreet || null,
        addressBuilding: addressBuilding || null,
        addressFloor: addressFloor || null,
        addressApartment: addressApartment || null,
      },
      select: {
        name: true,
        phone: true,
        company: true,
        addressCity: true,
        addressArea: true,
        addressStreet: true,
        addressBuilding: true,
        addressFloor: true,
        addressApartment: true,
      },
    });

    return NextResponse.json(updatedUser);
  } catch (error) {
    console.error("Profile update error:", error);
    return NextResponse.json(
      { message: "Failed to update profile" },
      { status: 500 }
    );
  }
}
