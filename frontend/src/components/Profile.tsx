import { useState } from "react"
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
} from "@/components/ui/card"
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar"
import {
  Button
} from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Input
} from "@/components/ui/input"
import {
  Label
} from "@/components/ui/label"
import {
  Textarea
} from "@/components/ui/textarea"
import {
  Separator
} from "@/components/ui/separator"
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select"
import { useAppSelector } from "@/hooks/useAppSelector"
import useAppDispatch from "@/hooks/useAppDispatch"
import { setUser } from "@/store/slices/userSlice"
import { toast } from "sonner"
import Loader from "./Loader"
import { useNavigate } from "react-router-dom"
import { axiosInstance } from "@/apis/axios"

export default function Profile() {
  const user_data = useAppSelector((state) => state.user);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [loading, setLoading] = useState<Boolean>(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const [user, setUserState] = useState({
    firstName: user_data.name ?? "",
    lastName: user_data.lastName ?? "",
    email: user_data.email ?? "",
    phone: user_data.phoneNumber ?? "",
    bio: user_data.bio ?? "",
    interests: user_data.interests,
    dob: user_data.dob ?? "",
    gender: user_data.gender ?? "",
    otherInfo: user_data.otherInfo ?? "",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Vivek",
  })
  const [editData, setEditData] = useState(user)


  const handleSave = async () => {
    setUserState(editData)
    const updatedUser = {
      id: user_data.id,
      name: editData.firstName ?? "",
      lastName: editData.lastName ?? "",
      email: editData.email ?? "",
      phoneNumber: editData.phone ?? "",
      bio: editData.bio ?? "",
      interests: editData.interests,
      dob: editData.dob ?? "",
      gender: editData.gender ?? "",
      otherInfo: editData.otherInfo ?? "",
    };
    dispatch(setUser(updatedUser));

    try {
      setLoading(true);
      const response = await axiosInstance.post("/users/profile", updatedUser);
      if (response) {
        toast.success("User profile updated successfully")
        setIsDialogOpen(false);
      }
    } catch (error) {
      console.error(error);
      toast.error("Error in updating profile")
    } finally {
      setLoading(false);
    }

  }

  return (
    loading ? <Loader fullscreen /> : <div className="min-h-screen flex items-center justify-center bg-neutral-900 p-6">
      <Card className="w-full max-w-2xl bg-neutral-800 text-neutral-100 border-neutral-700 shadow-2xl">
        <CardHeader className="flex items-center gap-4">
          <Avatar className="h-24 w-24 border border-neutral-600">
            <AvatarImage src={user.avatar} alt={`${user.firstName} ${user.lastName}`} />
            <AvatarFallback>
              {user.firstName.charAt(0)}
              {user.lastName.charAt(0)}
            </AvatarFallback>
          </Avatar>
          <div>
            <CardTitle className="text-2xl font-semibold">
              {user.firstName} {user.lastName}
            </CardTitle>
            <p className="text-neutral-400 text-sm">{user.email}</p>
            <p className="text-neutral-400 text-sm">{user.phone}</p>
          </div>
        </CardHeader>

        <Separator className="bg-neutral-700 my-4" />

        <CardContent>
          <div className="grid grid-cols-2 gap-6">
            <div>
              <h4 className="text-sm font-medium text-neutral-400">Bio</h4>
              <p className="text-neutral-200">{user.bio}</p>
            </div>
            <div>
              <h4 className="text-sm font-medium text-neutral-400">Interests</h4>
              <p className="text-neutral-200">{user.interests}</p>
            </div>
            <div>
              <h4 className="text-sm font-medium text-neutral-400">Date of Birth</h4>
              <p className="text-neutral-200">{user.dob}</p>
            </div>
            <div>
              <h4 className="text-sm font-medium text-neutral-400">Gender</h4>
              <p className="text-neutral-200">{user.gender}</p>
            </div>
            <div className="col-span-2">
              <h4 className="text-sm font-medium text-neutral-400">Other Information</h4>
              <p className="text-neutral-200">{user.otherInfo}</p>
            </div>
          </div>
        </CardContent>

        <CardFooter className="flex justify-end">
          <Button
            variant="outline"
            className="bg-neutral-700 hover:bg-neutral-600 text-neutral-100 mx-2"
            onClick={() => navigate("/userDashboard")}
          >
            Go to Dashboard
          </Button>

          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button
                variant="secondary"
                className="bg-neutral-700 hover:bg-neutral-600 text-neutral-100"
              >
                Edit Profile
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-neutral-800 border border-neutral-700 text-neutral-100 max-w-lg">
              <DialogHeader onClick={() => setIsDialogOpen(true)}>
                <DialogTitle>Edit Profile</DialogTitle>
              </DialogHeader>

              <div className="space-y-4 py-2 max-h-[70vh] overflow-y-auto pr-2">
                {/* Name Fields */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="firstName">First Name</Label>
                    <Input
                      id="firstName"
                      value={editData.firstName}
                      onChange={(e) =>
                        setEditData({ ...editData, firstName: e.target.value })
                      }
                      className="bg-neutral-900 border-neutral-700 text-neutral-100 mt-2"
                    />
                  </div>
                  <div>
                    <Label htmlFor="lastName">Last Name</Label>
                    <Input
                      id="lastName"
                      value={editData.lastName}
                      onChange={(e) =>
                        setEditData({ ...editData, lastName: e.target.value })
                      }
                      className="bg-neutral-900 border-neutral-700 text-neutral-100 mt-2"
                    />
                  </div>
                </div>

                {/* Email and Phone */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={editData.email}
                      onChange={(e) =>
                        setEditData({ ...editData, email: e.target.value })
                      }
                      className="bg-neutral-900 border-neutral-700 text-neutral-100 mt-2"
                    />
                  </div>
                  <div>
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input
                      id="phone"
                      type="tel"
                      value={editData.phone}
                      onChange={(e) =>
                        setEditData({ ...editData, phone: e.target.value })
                      }
                      className="bg-neutral-900 border-neutral-700 text-neutral-100 mt-2"
                    />
                  </div>
                </div>

                {/* Bio */}
                <div className="space-y-2">
                  <Label htmlFor="bio">Bio</Label>
                  <Textarea
                    id="bio"
                    value={editData.bio}
                    onChange={(e) =>
                      setEditData({ ...editData, bio: e.target.value })
                    }
                    className="bg-neutral-900 border-neutral-700 text-neutral-100 mt-2"
                  />
                </div>

                {/* Interests */}
                <div className="space-y-2">
                  <Label htmlFor="interests">Interests</Label>
                  <Input
                    id="interests"
                    value={editData.interests ? editData.interests.join(", ") : ""}
                    onChange={(e) =>
                      setEditData({
                        ...editData,
                        interests: e.target.value.split(",").map((i) => i.trim()),
                      })
                    }
                    className="bg-neutral-900 border-neutral-700 text-neutral-100 mt-2"
                  />
                </div>

                {/* Date of Birth & Gender */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="dob">Date of Birth</Label>
                    <Input
                      id="dob"
                      type="date"
                      value={editData.dob}
                      onChange={(e) =>
                        setEditData({ ...editData, dob: e.target.value })
                      }
                      className="bg-neutral-900 border-neutral-700 text-neutral-100 mt-2"
                    />
                  </div>
                  <div>
                    <Label htmlFor="gender">Gender</Label>
                    <Select
                      value={editData.gender}
                      onValueChange={(value) =>
                        setEditData({ ...editData, gender: value })
                      }
                    >
                      <SelectTrigger className="bg-neutral-900 border-neutral-700 text-neutral-100 mt-2">
                        <SelectValue placeholder="Select gender" />
                      </SelectTrigger>
                      <SelectContent className="bg-neutral-800 border-neutral-700">
                        <SelectItem value="Male">Male</SelectItem>
                        <SelectItem value="Female">Female</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Other Info */}
                <div className="space-y-2">
                  <Label htmlFor="otherInfo">Other Information</Label>
                  <Textarea
                    id="otherInfo"
                    value={editData.otherInfo}
                    onChange={(e) =>
                      setEditData({ ...editData, otherInfo: e.target.value })
                    }
                    className="bg-neutral-900 border-neutral-700 text-neutral-100 mt-2"
                  />
                </div>
              </div>

              <DialogFooter>
                <Button
                  onClick={handleSave}
                  className="bg-blue-600 hover:bg-blue-500 text-white"
                >
                  Save Changes
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </CardFooter>
      </Card>
    </div>
  )
}
