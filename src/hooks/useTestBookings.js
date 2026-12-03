import { useQuery } from "@tanstack/react-query";
import useAuth from "./useAuth";
import useAxiosSecure from "./useAxiosSecure";

const useTestBookings = () => {
  const axiosSecure = useAxiosSecure();
  const { user } = useAuth();

  const {
    data: testBookings = [],
    refetch,
    isLoading,
  } = useQuery({
    queryKey: ["testBookings", user?.email],
    enabled: !!user?.email,
    queryFn: async () => {
      const res = await axiosSecure.get(
        `/testBookings?email=${user.email}`,
      );
      return res.data;
    },
  });

  return [testBookings, refetch, isLoading];
};

export default useTestBookings;
