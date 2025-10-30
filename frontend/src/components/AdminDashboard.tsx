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

export default function AdminDashboard() {

  const [open, setOpen] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authorized, setAuthorized] = useState(false);
  const [loading, setLoading] = useState<Boolean>(false);

  const handleAccess = () => {
    if (email === "vivek@gmail.com" && password === "123") {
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
