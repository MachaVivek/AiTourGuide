import { SectionCards } from './section-cards'
import type { ISectionData } from './section-cards'

import { DataTable } from './data-table'
import FileAndLinkUploader from './file-website-link-uploader'
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

import { Button } from "@/components/ui/button";
import Loader from './Loader';
import { useNavigate } from 'react-router-dom';
import useAppDispatch from '@/hooks/useAppDispatch';
import { clearUser } from '@/store/slices/userSlice';
import { logOut } from '@/store/slices/authSlice';
import { LogOut } from 'lucide-react';
import { axiosInstance } from '@/apis/axios';

export default function AdminDashboard() {

  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [loading, setLoading] = useState<Boolean>(false);


  const [data, setData] = useState<ISectionData>();
  const [usersDetails, setUsersDetails]= useState();

  const getAdminReport = async () => {
    try {
      setLoading(true);
      const response = await axiosInstance.get("/chats/adminReport");
      if (response) {
        const res = response.data
        setData({ users: res.users, chats: res.chats, collections: res.collections, rating: res.rating })
        setUsersDetails(res.userDetails);
      }
    } catch (error) {
      console.error(error)
      toast.error("Error in fetching report")
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    getAdminReport();
  }, [])

  const logoutHandler = async () => {
    try {
      await axiosInstance.post("/users/logout");
    } catch(err) {
      console.error("Logout failed on backend", err);
    }
    dispatch(clearUser());
    dispatch(logOut());
    navigate("/login");
  };

  return (

    <>
      {loading && <Loader fullscreen />}

        <div className="flex flex-1 flex-col">
          <header className="sticky top-0 flex h-16 items-center justify-between gap-2 border-b px-4 lg:px-6 z-10 bg-background">
            <h1 className="text-xl font-bold">Admin Dashboard</h1>
            <div className="flex items-center gap-4">
              <Button onClick={() => navigate("/userDashboard")} variant="outline" className="flex items-center gap-2">
                Go to User Dashboard
              </Button>
              <Button onClick={logoutHandler} variant="destructive" className="flex items-center gap-2">
                <LogOut className="h-4 w-4" />
                Logout
              </Button>
            </div>
          </header>
          <div className="@container/main flex flex-1 flex-col gap-2">
            <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
              {data && <SectionCards data={data} />}
              <div className="px-4 lg:px-6">
                <FileAndLinkUploader />
              </div>
              {usersDetails && <DataTable data={usersDetails} />}
            </div>
          </div>
        </div>
    </>
  )
}
