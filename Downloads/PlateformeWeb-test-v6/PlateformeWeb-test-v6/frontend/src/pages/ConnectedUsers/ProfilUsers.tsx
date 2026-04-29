import { useState } from "react";
import Header from "@/components/layout/HeaderConnected";
import Footer from "@/components/layout/Footer";
import ProfileHeader from "@/components/profile/ProfileHeader";
import ProfileStats from "@/components/profile/ProfileStats";
import JobInfo from "@/components/profile/JobInfo";
import MentoringSection from "@/components/profile/MentoringSection";
import SkillsSection from "@/components/profile/SkillsSection";
import PersonalInfo from "@/components/profile/PersonnalInfo";
import AcademicInfo from "@/components/profile/AcademicInfo";

// Données du profil
const profileData = {
  name: "TRAORE Souleymane",
  initials: "TS",
  status: "Lauréat",
  promotion: "2025",
  speciality: "Génie Industriel",
  campus: "Paris - Cluny",
  nationality: "🇫🇷 Marocaine",
  memberSince: "Sept 2022",
  bio: "Ingénieur passionné par l'innovation automobile et les systèmes embarqués...",
  stats: { activities: 12, votes: 3, connections: 18, contributions: 8 },
  job: {
    title: "Ingénieur Développement",
    company: "Renault Group",
    location: "Paris, France",
    email: "youssef.benkirane@renault.com",
    domain: "Développement logiciel, IA, Systèmes embarqués"
  },
  personalInfo: {
    email: "youssef.b@ensam.eu",
    phone: "+212 6 12 34 56 78",
    nationality: "🇫🇷 Marocaine",
    language: "🇫🇷 Français"
  },
  academicInfo: {
    promotion: "2025",
    field: "Génie Industriel et Mécanique",
    campus: "Paris - Cluny",
    linkedin: "linkedin.com/in/ybenkirane"
  },
  skills: ["Systèmes embarqués", "Intelligence Artificielle", "Développement logiciel"]
};

const ProfilUsers = () => {
  const [isMentoringAvailable, setIsMentoringAvailable] = useState(true);

  return (
    <div className="min-h-screen bg-background font-sans">
      <Header />
      
      <main className="container mx-auto px-4 md:px-6 py-8">
        {/* En-tête de la page */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight">Votre Profil</h1>
          <p className="text-muted-foreground mt-2">Votre profil que vous pouvez modifier</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Colonne de gauche - Informations principales */}
          <div className="lg:col-span-2 space-y-8">
            <ProfileHeader profile={profileData} />
            <ProfileStats stats={profileData.stats} />
            <JobInfo job={profileData.job} />
          </div>

          {/* Colonne de droite - Informations additionnelles */}
          <div className="space-y-8">
            <MentoringSection 
              isAvailable={isMentoringAvailable}
              onToggle={() => setIsMentoringAvailable(!isMentoringAvailable)}
            />
            <SkillsSection skills={profileData.skills} />
          </div>
        </div>

        {/* Informations personnelles et académiques - Flexibles */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-8">
          <PersonalInfo info={profileData.personalInfo} />
          <AcademicInfo info={profileData.academicInfo} />
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default ProfilUsers;