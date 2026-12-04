import { updateCourseMutateFn } from "@/apis/course-api";
import { CourseFormData } from "@/schema/course-schema";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export const useUpdateCourse = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      courseId,
      data,
    }: {
      courseId: string;
      data: Partial<CourseFormData>;
    }) => updateCourseMutateFn({ courseId, data }),
    mutationKey: ["update-course"],
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["courses"] });
    },
  });
};
