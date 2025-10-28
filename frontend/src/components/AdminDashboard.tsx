import { SectionCards } from './section-cards'
import { DataTable } from './data-table'
import FileAndLinkUploader from './file-website-link-uploader'

export default function AdminDashboard() {

   const usersSampleData = [
    {
      id: 1,
      email: "aarav.mehta@example.com",
      name: "Aarav Mehta",
      chats_count: 15,
      collections_count: 4,
      enrolled_date: "2024-03-12",
      phone_number: "9876543210",
      date_of_birth: "2000-06-18",
      fields_interested: ["AI", "Robotics", "Math"],
      rating: 4.7,
      feedback: "Loves experimenting with new AI models Loves experimenting with new AI models Loves experimenting with new AI models.",
    },
    {
      id: 2,
      email: "isha.patel@example.com",
      name: "Isha Patel",
      chats_count: 9,
      collections_count: 2,
      enrolled_date: "2024-04-01",
      phone_number: "9123456789",
      date_of_birth: "2002-01-11",
      fields_interested: ["Design", "UI/UX", "Frontend"],
      rating: 4.2,
      feedback: "Has a strong sense of visual design.",
    },
    {
      id: 3,
      email: "karan.kumar@example.com",
      name: "Karan Kumar",
      chats_count: 21,
      collections_count: 5,
      enrolled_date: "2024-05-20",
      fields_interested: ["Cybersecurity", "Networking"],
      rating: 4.9,
      feedback: "Very analytical and detail-oriented.",
    },
    {
      id: 4,
      email: "meera.joshi@example.com",
      name: "Meera Joshi",
      chats_count: 12,
      collections_count: 3,
      enrolled_date: "2024-02-10",
      phone_number: "9988776655",
      fields_interested: ["Machine Learning", "Data Science"],
      rating: 4.5,
      feedback: "Active learner, loves solving problems.",
    },
    {
      id: 5,
      email: "rahul.sharma@example.com",
      name: "Rahul Sharma",
      chats_count: 6,
      collections_count: 1,
      enrolled_date: "2023-11-09",
      date_of_birth: "1999-09-21",
      fields_interested: ["Backend", "APIs"],
      feedback: "Prefers working on server-side systems.",
    },
    {
      id: 6,
      email: "priya.nair@example.com",
      name: "Priya Nair",
      chats_count: 18,
      collections_count: 6,
      enrolled_date: "2024-07-03",
      phone_number: "9876501234",
      date_of_birth: "2001-03-30",
      fields_interested: ["AI", "Ethics", "Philosophy"],
      rating: 4.8,
      feedback: "Balances logic with ethical considerations.",
    },
    {
      id: 7,
      email: "ananya.singh@example.com",
      name: "Ananya Singh",
      chats_count: 10,
      collections_count: 4,
      enrolled_date: "2024-01-15",
      fields_interested: ["Education", "EdTech"],
      rating: 4.3,
      feedback: "Focused on using tech for social good.",
    },
    {
      id: 8,
      email: "arjun.raj@example.com",
      name: "Arjun Raj",
      chats_count: 25,
      collections_count: 7,
      enrolled_date: "2024-08-09",
      phone_number: "9990012233",
      date_of_birth: "1998-12-02",
      fields_interested: ["Game Dev", "3D Graphics"],
      rating: 4.6,
      feedback: "Enjoys building immersive experiences.",
    },
    {
      id: 9,
      email: "riya.das@example.com",
      name: "Riya Das",
      chats_count: 7,
      collections_count: 2,
      enrolled_date: "2024-06-14",
      fields_interested: ["Healthcare", "Data Analytics"],
      rating: 4.1,
      feedback: "Has great curiosity for medical data insights.",
    },
    {
      id: 10,
      email: "manav.reddy@example.com",
      name: "Manav Reddy",
      chats_count: 13,
      collections_count: 5,
      enrolled_date: "2024-09-21",
      phone_number: "9023456789",
      fields_interested: ["Blockchain", "Finance"],
      rating: 4.9,
      feedback: "Builds solid blockchain prototypes quickly.",
    },
    {
      id: 11,
      email: "lavanya.pillai@example.com",
      name: "Lavanya Pillai",
      chats_count: 8,
      collections_count: 1,
      enrolled_date: "2024-03-19",
      date_of_birth: "2003-10-14",
      fields_interested: ["Psychology", "Neuroscience"],
      rating: 4.0,
      feedback: "Explores human-computer interaction deeply.",
    },
    {
      id: 12,
      email: "dev.singhal@example.com",
      name: "Dev Singhal",
      chats_count: 30,
      collections_count: 10,
      enrolled_date: "2024-10-05",
      phone_number: "9811122233",
      date_of_birth: "1997-07-07",
      fields_interested: ["Full Stack", "Cloud", "DevOps"],
      rating: 5.0,
      feedback: "Exceptionally fast at full-system development.",
    },
  ]

  return (
    <div className="flex flex-1 flex-col">
          <div className="@container/main flex flex-1 flex-col gap-2">
            <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
              <SectionCards />
              <div className="px-4 lg:px-6">
                <FileAndLinkUploader />
              </div>
              <DataTable data={usersSampleData} />
            </div>
          </div>
        </div>
  )
}
