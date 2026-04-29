import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import toast, { Toaster } from "react-hot-toast";
import HeaderConnected from "@/components/layout/HeaderConnected";
import Footer from "@/components/layout/Footer";
import EditProfilHeader from "@/components/EditProfil/EditProfilHeader";
import ProfilePhotoUpload from "@/components/EditProfil/ProfilePhotoUpload";
import PersonalInfoForm from "@/components/EditProfil/PersonalInfoForm";
import BiographyForm from "@/components/EditProfil/BiographyForm";
import AcademicInfoForm from "@/components/EditProfil/AcademicInfoForm";
import LinkedInInput from "@/components/EditProfil/LinkedlnInput";
import InterestsSection from "@/components/EditProfil/InterestsSection";
// === IMPORT COMMENTÉ ===
// import LookingForSection from "@/components/EditProfil/LookingForSection";
import FormActions from "@/components/EditProfil/FormActions";
import { initialFormData } from "@/data/profileFormData";
import { ProfileService } from "@/services/profileService";
import { AuthService } from "@/services/authService";

interface FormData {
  personalInfo: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    nationality: string;
    language: string;
  };
  biography: string;
  academicInfo: {
    promotion: string;
    field: string;
    // campus: string;  // ← SUPPRIMÉ
  };
  linkedin: string;
  interests: string[];
  lookingFor: string[];
}

const EditProfilePage = () => {
  const navigate = useNavigate();
  
  // États pour chaque section
  const [formData, setFormData] = useState<FormData>(initialFormData);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Charger le profil depuis l'API
  useEffect(() => {
    const loadProfile = async () => {
      try {
        const currentUser = AuthService.getCurrentUser();
        if (!currentUser) {
          setError('Utilisateur non connecté');
          setIsLoading(false);
          return;
        }

        const profile = await ProfileService.getMyProfile();
        
        // Mapper les données API vers le format du formulaire
        setFormData({
          personalInfo: {
            firstName: profile.firstName || currentUser.first_name || '',
            lastName: profile.lastName || currentUser.last_name || '',
            email: profile.email || currentUser.email || '',
            phone: profile.phone || '',
            nationality: profile.nationality || profile.country_name || '',
            language: profile.preferred_language || profile.language || '🇫🇷 Français',
          },
          biography: profile.biography || profile.biographie || '',
          academicInfo: {
            promotion: profile.promotion || currentUser.promotion || '',
            field: profile.field || profile.specialite_intitule || currentUser.specialite?.toString() || '',
            // campus: profile.campus || '',  // ← SUPPRIMÉ
          },
          linkedin: profile.linkedin || profile.linkedin_url || '',
          interests: profile.interests || [],
          lookingFor: profile.lookingFor || profile.looking_for || [],
        });
      } catch (err) {
        console.error('Erreur chargement profil:', err);
        setError('Impossible de charger le profil');
        toast.error('Impossible de charger le profil');
      } finally {
        setIsLoading(false);
      }
    };

    loadProfile();
  }, []);

  // Handlers pour chaque section
  const handlePersonalInfoChange = (newData: any) => {
    setFormData(prev => ({
      ...prev,
      personalInfo: newData
    }));
  };

  const handleBiographyChange = (biography: string) => {
    setFormData(prev => ({
      ...prev,
      biography
    }));
  };

  const handleAcademicInfoChange = (newData: any) => {
    setFormData(prev => ({
      ...prev,
      academicInfo: newData
    }));
  };

  const handleLinkedInChange = (linkedin: string) => {
    setFormData(prev => ({
      ...prev,
      linkedin
    }));
  };

  const handleInterestsChange = (interests: string[]) => {
    setFormData(prev => ({
      ...prev,
      interests
    }));
  };

  // === FONCTION COMMENTÉE ===
  // const handleLookingForChange = (lookingFor: string[]) => {
  //   setFormData(prev => ({
  //     ...prev,
  //     lookingFor
  //   }));
  // };

  // Actions du formulaire
  const handleSave = async () => {
    setIsSaving(true);
    setError(null);
    
    try {
      // Mapper les données du formulaire vers le format API
      // Note: on n'envoie pas specialite car c'est une FK qui nécessite un ID
      const updateData = {
        firstName: formData.personalInfo.firstName,
        lastName: formData.personalInfo.lastName,
        phone: formData.personalInfo.phone,
        language: formData.personalInfo.language,
        biography: formData.biography,
        promotion: formData.academicInfo.promotion,
        // campus: formData.academicInfo.campus,  // ← SUPPRIMÉ
        linkedin: formData.linkedin,
        interests: formData.interests,
        lookingFor: formData.lookingFor,
      };
      
      await ProfileService.updateMyProfile(updateData);
      
      toast.success('✓ Profil mis à jour avec succès !', {
        duration: 3000,
        position: 'top-right',
        style: {
          background: '#fff',
          color: '#166534',
          borderLeft: '4px solid #22c55e',
          padding: '12px 16px',
          borderRadius: '8px',
        },
      });
      
      // Redirection après 1.5 secondes pour voir la notification
      setTimeout(() => {
        navigate('/profil');
      }, 1500);
      
    } catch (err: any) {
      console.error('Erreur sauvegarde profil:', err);
      // Afficher un message d'erreur plus détaillé
      if (err.response?.data) {
        const errorData = err.response.data;
        if (typeof errorData === 'object') {
          const messages = Object.entries(errorData)
            .map(([key, val]) => `${key}: ${Array.isArray(val) ? val[0] : val}`)
            .join(', ');
          setError(`Erreur: ${messages}`);
          toast.error(`✗ ${messages}`, {
            duration: 4000,
            position: 'top-right',
            style: {
              background: '#fff',
              color: '#991b1b',
              borderLeft: '4px solid #ef4444',
              padding: '12px 16px',
              borderRadius: '8px',
            },
          });
        } else {
          setError(errorData.message || 'Erreur lors de la sauvegarde');
          toast.error(`✗ ${errorData.message || 'Erreur lors de la sauvegarde'}`, {
            duration: 4000,
            position: 'top-right',
          });
        }
      } else {
        setError(err.message || 'Erreur lors de la sauvegarde du profil');
        toast.error(`✗ ${err.message || 'Erreur lors de la sauvegarde du profil'}`, {
          duration: 4000,
          position: 'top-right',
        });
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    if (window.confirm("Voulez-vous vraiment annuler les modifications?")) {
      navigate('/profil');
    }
  };

  const handlePreview = () => {
    navigate('/profil');
  };

  // Affichage du chargement
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 font-sans">
        <Toaster position="top-right" />
        <HeaderConnected />
        <main className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            <span className="ml-3 text-gray-600">Chargement du profil...</span>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  // Affichage de l'erreur
  if (error && !formData.personalInfo.email) {
    return (
      <div className="min-h-screen bg-gray-50 font-sans">
        <Toaster position="top-right" />
        <HeaderConnected />
        <main className="container mx-auto px-4 py-8">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
            <p className="text-red-600">{error}</p>
            <button 
              onClick={() => navigate('/connexion')}
              className="mt-4 text-blue-600 hover:underline"
            >
              Se connecter
            </button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      <Toaster 
        position="top-right"
        reverseOrder={false}
        gutter={8}
        toastOptions={{
          duration: 3000,
          success: {
            style: {
              background: '#fff',
              borderLeft: '4px solid #22c55e',
              padding: '12px 16px',
              borderRadius: '8px',
            },
          },
          error: {
            style: {
              background: '#fff',
              borderLeft: '4px solid #ef4444',
              padding: '12px 16px',
              borderRadius: '8px',
            },
          },
        }}
      />
      
      {/* UTILISE HeaderConnected au lieu de Header */}
      <HeaderConnected />
      
      <main className="container mx-auto px-4 md:px-6 py-8 max-w-6xl">
        <EditProfilHeader />
        
        {/* Bannière d'erreur de sauvegarde (conservée pour compatibilité) */}
        {error && formData.personalInfo.email && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <div className="flex items-center justify-between">
              <p className="text-red-700">{error}</p>
              <button 
                onClick={() => setError(null)} 
                className="text-red-500 hover:text-red-700"
              >
                ×
              </button>
            </div>
          </div>
        )}
        
        <ProfilePhotoUpload />
        
        <PersonalInfoForm
          data={formData.personalInfo}
          onChange={handlePersonalInfoChange}
        />
        
        <BiographyForm
          value={formData.biography}
          onChange={handleBiographyChange}
        />
        
        <AcademicInfoForm
          data={formData.academicInfo}
          onChange={handleAcademicInfoChange}
        />
        
        <LinkedInInput
          value={formData.linkedin}
          onChange={handleLinkedInChange}
        />
        
        <InterestsSection
          interests={formData.interests}
          setInterests={handleInterestsChange}
        />
        
        {/* === SECTION "JE RECHERCHE ACTUELLEMENT" COMMENTÉE ===
        <LookingForSection
          items={formData.lookingFor}
          setItems={handleLookingForChange}
        />
        === FIN SECTION COMMENTÉE === */}
        
        <FormActions
          onCancel={handleCancel}
          onPreview={handlePreview}
          onSave={handleSave}
          isSaving={isSaving}
        />
      </main>
      
      <Footer />
    </div>
  );
};

export default EditProfilePage;