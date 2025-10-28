import React from "react";
import { FiMail, FiLinkedin, FiGithub } from "react-icons/fi";
import { SiLeetcode } from "react-icons/si";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface AuthorProps {
  name: string;
  role: string;
  email: string;
  linkedin: string;
  github: string;
  leetcode: string;
  experience: { company: string; role: string; duration?: string }[];
  education: { degree: string; institute: string; percentage: string }[];
  skills: string[];
  achievements: string[];
  avatar?: string;
}

const AuthorCard: React.FC<AuthorProps> = ({
  name,
  role,
  email,
  linkedin,
  github,
  leetcode,
  experience,
  education,
  skills,
  achievements,
  avatar,
}) => {
  return (
    <div className="flex justify-center py-12 px-6  min-h-screen">
      <Card className="w-full max-w-5xl bg-neutral-900/80 backdrop-blur-xl border border-gray-800 shadow-2xl hover:shadow-gray-800/40 transition-all duration-500 rounded-3xl overflow-hidden">
        <CardContent className="flex flex-col md:flex-row gap-10 items-center md:items-start p-10">
          {/* Avatar Section */}
          <div className="relative group">
            <img
              src={avatar || ""}
              alt={name}
              className="w-36 h-36 rounded-full border-4 border-gray-700 object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-gray-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          </div>

          {/* Info Section */}
          <div className="flex-1 space-y-6">
            {/* Name + Role */}
            <div>
              <h2 className="text-3xl font-extrabold text-gray-100 tracking-tight">{name}</h2>
              <p className="text-gray-400 text-lg">{role}</p>
            </div>

            {/* Social Links */}
            <div className="flex items-center gap-6 text-gray-300">
              <a
                href={`mailto:${email}`}
                target="_blank"
                className="hover:text-blue-400 hover:scale-110 transition-transform duration-300"
              >
                <FiMail size={24} />
              </a>
              <a
                href={linkedin}
                target="_blank"
                className="hover:text-blue-500 hover:scale-110 transition-transform duration-300"
              >
                <FiLinkedin size={24} />
              </a>
              <a
                href={github}
                target="_blank"
                className="hover:text-gray-100 hover:scale-110 transition-transform duration-300"
              >
                <FiGithub size={24} />
              </a>
              <a
                href={leetcode}
                target="_blank"
                className="hover:text-orange-400 hover:scale-110 transition-transform duration-300"
              >
                <SiLeetcode size={24} />
              </a>
            </div>

            {/* Experience */}
            <div>
              <h3 className="text-xl font-semibold text-gray-100 mb-2">Experience</h3>
              <ul className="text-gray-300 space-y-1">
                {experience.map((exp, idx) => (
                  <li key={idx}>
                    <span className="font-medium text-gray-100">{exp.role}</span> @{" "}
                    {exp.company}{" "}
                    <span className="text-gray-500">{exp.duration && `(${exp.duration})`}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Education */}
            <div>
              <h3 className="text-xl font-semibold text-gray-100 mb-2">Education</h3>
              <ul className="text-gray-300 space-y-1">
                {education.map((edu, idx) => (
                  <li key={idx}>
                    <span className="font-medium">{edu.degree}</span> — {edu.institute}{" "}
                    <span className="text-gray-500">({edu.percentage})</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Skills */}
            <div>
              <h3 className="text-xl font-semibold text-gray-100 mb-2">Skills</h3>
              <div className="flex flex-wrap gap-2">
                {skills.map((skill, idx) => (
                  <Badge
                    key={idx}
                    className="bg-gray-800 hover:bg-gray-700 text-gray-200 text-sm py-1 px-3 rounded-full"
                  >
                    {skill}
                  </Badge>
                ))}
              </div>
            </div>

            {/* Achievements */}
            <div>
              <h3 className="text-xl font-semibold text-gray-100 mb-2">Achievements</h3>
              <ul className="text-gray-300 list-disc list-inside space-y-1">
                {achievements.map((ach, idx) => (
                  <li key={idx}>{ach}</li>
                ))}
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

// export default AuthorCard;

const AboutUs: React.FC = () => {


  const avatarUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(
    "Macha Vivek"
  )}&size=100&background=808080&color=ffffff`;

  return (
    <main className="min-h-screen bg-neutral-900 text-gray-100">

      <AuthorCard name="Vivek Macha" role="Software Engineer" email="machavivek2003@gmail.com" linkedin="https://www.linkedin.com/in/macha-vivek-66a474276" github="https://github.com/MachaVivek" leetcode="https://leetcode.com/u/machavivek19/" experience={[{ company: "Eksaq", role: "Associate Software Engineer", duration: "2024 - Present" },]} education={[{ degree: "B.Tech CSE", institute: "Keshav Memorial Institute of Technology", percentage: "9.5 CGPA" },]} skills={[
        "Java", "Python", "C++", "TypeScript", "JavaScript", "Node.js", "Express.js", "React.js", "React Native", "Tailwind CSS", "MySQL", "MongoDB", "Firebase", "Solidity", "Hardhat", "OpenZeppelin", "MetaMask", "NFTs", "Machine Learning", "Deep Learning", "TensorFlow", "Keras", "Operating Systems", "Computer Networks", "Docker", "Git",]} achievements={["Knight ranking in LeetCode", "Secured 3rd rank in college academics",]} avatar={avatarUrl} />

    </main>
  );
};

export default AboutUs;
