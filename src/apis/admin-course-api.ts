import axiosClient from "@/utils/axios-client";

export type AdminCourseStatus =
  | "DRAFT"
  | "PENDING_REVIEW"
  | "APPROVED"
  | "REJECTED"
  | "PUBLISHED"
  | "UNPUBLISHED"
  | "ARCHIVED";

export interface AdminReviewLecture {
  id: string;
  title: string;
  type: string;
  video?: { duration: number | null; status: string } | null;
}

export interface AdminReviewSection {
  id: string;
  title: string;
  lectures: AdminReviewLecture[];
}

export interface AdminCourseItem {
  id: string;
  title: string;
  subtitle?: string | null;
  description: string;
  thumbnail?: string | null;
  price: number;
  level: string;
  status: AdminCourseStatus;
  published: boolean;
  createdAt: string;
  updatedAt: string;
  category: { id: string; name: string } | null;
  instructor: {
    user: { id: string; name: string; email?: string | null };
  };
  sections: AdminReviewSection[];
  _count?: { sections: number; enrollments: number };
}

export interface AdminCoursesStats {
  total: number;
  draft: number;
  pending: number;
  approved: number;
  rejected: number;
  published: number;
}

export interface AdminCoursesResponse {
  courses: AdminCourseItem[];
  stats: AdminCoursesStats;
}

export interface AdminReviewQueueResponse {
  courses: AdminCourseItem[];
  stats: {
    pending: number;
    approved: number;
    rejected: number;
    published: number;
  };
}

export const getAdminCoursesQueryFn = async (
  status?: AdminCourseStatus | "ALL",
): Promise<AdminCoursesResponse> => {
  const params = status && status !== "ALL" ? { status } : undefined;
  const res = await axiosClient.get<AdminCoursesResponse>("/admin/courses", {
    params,
  });
  return res.data;
};

export const getAdminCourseReviewQueueQueryFn =
  async (): Promise<AdminReviewQueueResponse> => {
    const res = await axiosClient.get<AdminReviewQueueResponse>(
      "/admin/courses/review-queue",
    );
    return res.data;
  };

export const getAdminCourseByIdQueryFn = async (
  courseId: string,
): Promise<{ course: AdminCourseItem }> => {
  const res = await axiosClient.get<{ course: AdminCourseItem }>(
    `/admin/courses/${courseId}`,
  );
  return res.data;
};

export const reviewAdminCourseMutateFn = async ({
  courseId,
  status,
  notes,
}: {
  courseId: string;
  status: "APPROVED" | "REJECTED";
  notes?: string;
}) => {
  const res = await axiosClient.patch(`/admin/courses/${courseId}/review`, {
    status,
    ...(notes?.trim() ? { notes: notes.trim() } : {}),
  });
  return res.data;
};

export const approveAdminCourseMutateFn = async (courseId: string) => {
  const res = await axiosClient.post(`/admin/courses/${courseId}/approve`);
  return res.data;
};

export const rejectAdminCourseMutateFn = async ({
  courseId,
  notes,
}: {
  courseId: string;
  notes?: string;
}) => {
  const res = await axiosClient.post(`/admin/courses/${courseId}/reject`, {
    ...(notes?.trim() ? { notes: notes.trim() } : {}),
  });
  return res.data;
};
