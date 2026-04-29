/**
 * Hook pour gérer le profil utilisateur
 * Utilisé par ViewProfilUser et EditProfilePage
 */

import { useState, useEffect } from 'react';
import { ProfileService } from '@/services/profileService';
import { AuthService } from '@/services/authService';
import { ProfileApiResponse } from '@/types/laureats-connected';
import { getAbsoluteMediaUrl } from '@/lib/utils';

interface UserProfileData {
  id: number;
  name: string;
  initials: string;
  status: string;
  promotion: string;
  filiere: string;
  country: string;
  countryFlag: string;
  memberSince: string;
  email: string;
  phone: string;
  nationality: string;
  language: string;
  linkedin: string;
  biography: string;
  campus: string;
  avatarUrl: string;
  interests: string[];
  lookingFor: string[];
  stats: {
    activities: number;
    votes: number;
    connections: number;
    contributions: number;
  };
  academicInfo: {
    promotion: string;
    filiere: string;
    campus: string;
    linkedin: string;
  };
}

interface UseUserProfileReturn {
  profile: UserProfileData | null;
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  updateProfile: (data: Partial<UserProfileData>) => Promise<boolean>;
  uploadPhoto: (file: File) => Promise<string | null>;
}

export function useUserProfile(): UseUserProfileReturn {
  const [profile, setProfile] = useState<UserProfileData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProfile = async () => {
    setIsLoading(true);
    setError(null);

    try {
      // Vérifier si l'utilisateur est connecté
      const currentUser = AuthService.getCurrentUser();
      if (!currentUser) {
        setError('Utilisateur non connecté');
        setIsLoading(false);
        return;
      }

      // Récupérer le profil depuis l'API
      const apiProfile = await ProfileService.getMyProfile();
      
      // === STATS COMMENTÉES ===
      // let stats = { activities: 0, votes: 0, connections: 0, contributions: 0 };
      // try {
      //   stats = await ProfileService.getMyStats();
      // } catch (e) {
      //   console.warn('Impossible de récupérer les stats:', e);
      // }

      // Transformer les données API en format attendu
      const transformedProfile: UserProfileData = {
        id: apiProfile.id,
        name: `${apiProfile.lastName?.toUpperCase() || ''} ${apiProfile.firstName || ''}`.trim(),
        initials: `${apiProfile.firstName?.[0] || ''}${apiProfile.lastName?.[0] || ''}`.toUpperCase(),
        status: 'Actif',
        promotion: apiProfile.promotion || '',
        filiere: apiProfile.field || apiProfile.specialite_intitule || '',
        country: apiProfile.country_name || '',
        countryFlag: apiProfile.country_flag || '',
        memberSince: formatDate(apiProfile.date_joined),
        email: apiProfile.email || '',
        phone: apiProfile.phone || '',
        nationality: apiProfile.nationality || apiProfile.country_name || '',
        language: apiProfile.language === 'fr' ? 'Français' : 'English',
        linkedin: apiProfile.linkedin || apiProfile.linkedin_url || '',
        biography: apiProfile.biography || apiProfile.biographie || '',
        campus: apiProfile.campus || '',
        avatarUrl: getAbsoluteMediaUrl(apiProfile.photoUrl || apiProfile.avatar_url),
        interests: apiProfile.interests || [],
        lookingFor: apiProfile.lookingFor || apiProfile.looking_for || [],
        // === STATS COMMENTÉES ===
        stats: {
          activities: 0, // stats.activities || 0,
          votes: 0, // stats.votes || 0,
          connections: 0, // stats.connections || 0,
          contributions: 0, // stats.contributions || 0,
        },
        academicInfo: {
          promotion: apiProfile.promotion || '',
          filiere: apiProfile.field || apiProfile.specialite_intitule || '',
          campus: apiProfile.campus || '',
          linkedin: apiProfile.linkedin || apiProfile.linkedin_url || '',
        },
      };

      setProfile(transformedProfile);
    } catch (err: any) {
      console.error('Erreur lors du chargement du profil:', err);
      setError(err.message || 'Erreur lors du chargement du profil');
    } finally {
      setIsLoading(false);
    }
  };

  const updateProfile = async (data: Partial<UserProfileData>): Promise<boolean> => {
    try {
      // Transformer les données pour l'API
      const apiData: any = {};
      
      if (data.name) {
        const parts = data.name.split(' ');
        apiData.lastName = parts[0];
        apiData.firstName = parts.slice(1).join(' ');
      }
      if (data.phone) apiData.phone = data.phone;
      if (data.biography) apiData.biography = data.biography;
      if (data.campus) apiData.campus = data.campus;
      if (data.linkedin) apiData.linkedin = data.linkedin;
      if (data.interests) apiData.interests = data.interests;
      if (data.lookingFor) apiData.lookingFor = data.lookingFor;
      if (data.language) apiData.language = data.language === 'Français' ? 'fr' : 'en';

      await ProfileService.updateMyProfile(apiData);
      await fetchProfile(); // Rafraîchir le profil
      return true;
    } catch (err: any) {
      console.error('Erreur lors de la mise à jour:', err);
      setError(err.message || 'Erreur lors de la mise à jour');
      return false;
    }
  };

  const uploadPhoto = async (file: File): Promise<string | null> => {
    try {
      const result = await ProfileService.uploadProfilePhoto(file);
      await fetchProfile(); // Rafraîchir le profil
      return result.photoUrl;
    } catch (err: any) {
      console.error('Erreur lors de l\'upload:', err);
      setError(err.message || 'Erreur lors de l\'upload');
      return null;
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  return {
    profile,
    isLoading,
    error,
    refetch: fetchProfile,
    updateProfile,
    uploadPhoto,
  };
}

// Helper pour formater la date
function formatDate(dateString: string): string {
  if (!dateString) return '';
  const date = new Date(dateString);
  const months = ['Jan', 'Fév', 'Mars', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sept', 'Oct', 'Nov', 'Déc'];
  return `${months[date.getMonth()]} ${date.getFullYear()}`;
}

export default useUserProfile;
