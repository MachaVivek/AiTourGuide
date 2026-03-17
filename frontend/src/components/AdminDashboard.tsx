import { SectionCards } from './section-cards'
import type { ISectionData } from './section-cards'

import { DataTable } from './data-table'
import FileAndLinkUploader from './file-website-link-uploader'
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import Loader from './Loader';
import axios from 'axios';
import { useAppSelector } from '@/hooks/useAppSelector';
import { useNavigate } from 'react-router-dom';
import useAppDispatch from '@/hooks/useAppDispatch';
import { clearUser } from '@/store/slices/userSlice';
import { LogOut } from 'lucide-react';

export default function AdminDashboard() {

  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.user);
  const isAdmin = user?.email === import.meta.env.VITE_ADMIN_EMAIL;

  const [open, setOpen] = useState(!isAdmin);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authorized, setAuthorized] = useState(isAdmin);
  const [loading, setLoading] = useState<Boolean>(false);

  const handleAccess = () => {
    if (email === import.meta.env.VITE_ADMIN_EMAIL && password === import.meta.env.VITE_ADMIN_PASSWORD) {
      toast.success("Welcome Admin!");
      setAuthorized(true);
      setOpen(false);
    } else {
      toast.error("Invalid credentials");
    }
  };


  const [data, setData] = useState<ISectionData>();
  const [usersDetails, setUsersDetails]= useState();

  const getAdminReport = async () => {
    try {
      setLoading(true);
      const response = await axios.get("/api/chats/adminReport");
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

  const logoutHandler = () => {
    dispatch(clearUser());
    navigate("/login");
  };

  return (

    <>

      {loading && <Loader fullscreen />}

      <Dialog open={open}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Admin Access Required</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <Input placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
            <Input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
            <Button onClick={handleAccess} className="w-full">Access</Button>
          </div>
        </DialogContent>
      </Dialog>

      {authorized &&
        <div className="flex flex-1 flex-col">
          <header className="sticky top-0 flex h-16 items-center justify-between gap-2 border-b px-4 lg:px-6 z-10 bg-background">
            <h1 className="text-xl font-bold">Admin Dashboard</h1>
            <Button onClick={logoutHandler} variant="destructive" className="flex items-center gap-2">
              <LogOut className="h-4 w-4" />
              Logout
            </Button>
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
      }
    </>
  )
}
