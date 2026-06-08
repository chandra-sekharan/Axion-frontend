import { create } from 'zustand';   


export type UserDetail = {
  id: string;
  username: string;
  email: string;
  enabled: boolean;
  userPlan: 'free' | 'pro';
};

type UserDetailState = {
  userDetail: UserDetail | null;
  isLoading: boolean;
  fetchUserDetail: (userId: string) => Promise<void>;
};

export const useUserDetailStore = create<UserDetailState>((set) => ({
  userDetail: null,
  isLoading: false,

  fetchUserDetail: async (userId) => {
    set({ isLoading: true });

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/user/${userId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!res.ok) {
        throw new Error(`Failed to fetch user detail: ${res.statusText}`);
      }

      const data = await res.json();
      set({ userDetail: data, isLoading: false });
    } catch (err: any) {
      console.error('Error fetching user detail:', err);
      set({ isLoading: false });
    }
  },
}));