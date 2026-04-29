import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Header from '../../components/layout/HeaderConnected';
import Footer from '../../components/layout/Footer';
import { useUserProfile } from '../../hooks/useUserProfile';
import { AuthService } from '../../services/authService';

const ViewProfilUser: React.FC = () => {
  // Hook pour charger le profil depuis l'API
  const { profile, isLoading, error } = useUserProfile();
  const currentUser = AuthService.getCurrentUser();
  
  // Déterminer le chemin d'édition selon le rôle
  const getEditProfilePath = () => {
    if (currentUser?.role === 'laureat') {
      return '/laureats/edit-profile';
    }
    return '/edit-profile';
  };
  
  // États pour les boutons actifs
  const [activeButton, setActiveButton] = useState<'modifier' | 'partager' | 'profil' | null>(null);
  const [activeTab, setActiveTab] = useState<'apropos' | 'historique' | 'competences'>('apropos');

  // Données pour l'historique
  const historiqueData = [
    { date: "2022", event: "Admission à l'ENSAM" },
    { date: "2023", event: "Stage chez Renault" },
    { date: "2024", event: "Projet de fin d'études" },
  ];

  // Données pour les compétences
  const competencesData = [
    { categorie: "Techniques", competences: ["CAD/CAM", "Robotique", "Gestion de production"] },
    { categorie: "Langues", competences: ["Français (C2)", "Anglais (B2)", "Arabe (Natif)"] },
    { categorie: "Soft Skills", competences: ["Leadership", "Travail d'équipe", "Résolution de problèmes"] },
  ];

  // Affichage du chargement
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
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
  if (error || !profile) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <main className="container mx-auto px-4 py-8">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
            <p className="text-red-600">{error || 'Impossible de charger le profil'}</p>
            <Link to="/connexion" className="mt-4 inline-block text-blue-600 hover:underline">
              Se connecter
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Utilise ton Header existant */}
      <Header />

      <main className="container mx-auto px-4 py-8">
        {/* Titre principal dans un rectangle bleu foncé */}
        <div className="bg-[#172d45] rounded-xl p-6 mb-8 shadow-lg">
          <h1 className="text-3xl font-bold text-white mb-2">
            Votre Profil
          </h1>
          <p className="text-white/80">
            Votre profil que vous pouvez modifier
          </p>
        </div>

        {/* Section profil principal */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          {/* 1. Nom et statut avec photo de profil */}
          <div className="mb-6">
            <div className="flex items-start gap-4">
              {/* Photo de profil */}
              <div className="flex-shrink-0">
                {profile.avatarUrl ? (
                  <img 
                    src={profile.avatarUrl} 
                    alt={profile.name}
                    className="w-16 h-16 rounded-full object-cover shadow-md"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-full bg-gradient-to-r from-blue-400 to-purple-500 flex items-center justify-center text-white text-xl font-bold shadow-md">
                    {profile.initials}
                  </div>
                )}
              </div>
              
              <div>
                <h2 className="text-2xl font-bold text-gray-900">{profile.name}</h2>
                <div className="flex items-center gap-4 mt-2">
                  <span className="px-3 py-1 bg-green-100 text-green-800 text-sm font-medium rounded-full">
                    {profile.status}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* RECTANGLE PRINCIPAL avec un rectangle à l'intérieur */}
          <div className="bg-gradient-to-r from-blue-50 to-gray-50 border border-blue-100 rounded-xl p-8 mb-8 shadow-md">
            
            {/* RECTANGLE INTÉRIEUR pour les 4 infos */}
            <div className="bg-white border border-gray-200 rounded-lg p-6 mb-8 shadow-sm">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                
                {/* Promotion */}
                <div className="flex flex-col">
                  <div className="text-lg font-semibold text-gray-700 mb-1">Promotion</div>
                  <div className="text-2xl font-bold text-gray-900">{profile.promotion}</div>
                </div>
                
                {/* Filière */}
                <div className="flex flex-col">
                  <div className="text-lg font-semibold text-gray-700 mb-1">Filière</div>
                  <div className="text-lg font-medium text-gray-900">{profile.filiere}</div>
                </div>
                
                {/* Pays */}
                <div className="flex flex-col">
                  <div className="text-lg font-semibold text-gray-700 mb-1">Pays</div>
                  <div className="text-lg font-medium text-gray-900">{profile.countryFlag} {profile.country}</div>
                </div>
                
                {/* Membre depuis */}
                <div className="flex flex-col">
                  <div className="text-lg font-semibold text-gray-700 mb-1">Membre depuis</div>
                  <div className="text-lg font-medium text-gray-900">{profile.memberSince}</div>
                </div>
              </div>
            </div>

            {/* 3. Boutons d'action - CENTRÉS */}
            <div className="flex flex-wrap gap-4 justify-center">
              {/* MODIFIER LE PROFIL - LIEN SELON LE RÔLE */}
              <Link to={getEditProfilePath()}>
                <button 
                  className="px-6 py-3 font-medium rounded-lg transition bg-white text-gray-800 border border-gray-300 hover:bg-gray-50 hover:shadow-sm"
                >
                  Modifier le profil
                </button>
              </Link>
              
              <button 
                onClick={() => setActiveButton('partager')}
                className={`px-6 py-3 font-medium rounded-lg transition ${
                  activeButton === 'partager' 
                    ? 'bg-orange-500 text-white hover:bg-orange-600 shadow-md' 
                    : 'bg-white text-gray-800 border border-gray-300 hover:bg-gray-50 hover:shadow-sm'
                }`}
              >
                Partager
              </button>
              
              <button 
                onClick={() => setActiveButton('profil')}
                className={`px-6 py-3 font-medium rounded-lg transition ${
                  activeButton === 'profil' 
                    ? 'bg-orange-500 text-white hover:bg-orange-600 shadow-md' 
                    : 'bg-white text-gray-800 border border-gray-300 hover:bg-gray-50 hover:shadow-sm'
                }`}
              >
                Profil Public
              </button>
            </div>
          </div>

          {/* ===== SECTION STATISTIQUES COMMENTÉE =====
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Vos Statistiques</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-center hover:shadow-md transition-shadow">
                <p className="text-3xl font-bold text-yellow-700">{profile.stats.activities}</p>
                <p className="text-gray-600">Activités</p>
              </div>
              
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-center hover:shadow-md transition-shadow">
                <p className="text-3xl font-bold text-yellow-700">{profile.stats.votes}</p>
                <p className="text-gray-600">Votes</p>
              </div>
              
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-center hover:shadow-md transition-shadow">
                <p className="text-3xl font-bold text-yellow-700">{profile.stats.connections}</p>
                <p className="text-gray-600">Connexions</p>
              </div>
              
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-center hover:shadow-md transition-shadow">
                <p className="text-3xl font-bold text-yellow-700">{profile.stats.contributions}</p>
                <p className="text-gray-600">Contributions</p>
              </div>
            </div>
          </div>
          ===== FIN SECTION STATISTIQUES COMMENTÉE ===== */}

          {/* 5. Onglets À propos/Historique/Compétences - CENTRÉS */}
          <div className="mb-8">
            <div className="flex space-x-4 mb-6 justify-center">
              <button 
                onClick={() => setActiveTab('apropos')}
                className={`px-5 py-2.5 font-medium rounded-lg transition ${
                  activeTab === 'apropos' 
                    ? 'bg-orange-500 text-white hover:bg-orange-600' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                À propos
              </button>
              
              <button 
                onClick={() => setActiveTab('historique')}
                className={`px-5 py-2.5 font-medium rounded-lg transition ${
                  activeTab === 'historique' 
                    ? 'bg-orange-500 text-white hover:bg-orange-600' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Historique
              </button>
              
              <button 
                onClick={() => setActiveTab('competences')}
                className={`px-5 py-2.5 font-medium rounded-lg transition ${
                  activeTab === 'competences' 
                    ? 'bg-orange-500 text-white hover:bg-orange-600' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Compétences
              </button>
            </div>

            {/* Contenu en fonction de l'onglet sélectionné */}
            {activeTab === 'apropos' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Informations personnelles */}
                <div className="bg-gray-50 rounded-lg p-6">
                  <h3 className="text-xl font-bold text-gray-800 mb-4">Informations personnelles</h3>
                  <div className="space-y-4">
                    {/* Email */}
                    <div className="flex justify-between items-center border-b pb-2">
                      <span className="text-sm font-medium text-gray-500">Email</span>
                      <span className="font-medium text-gray-900">{profile.email}</span>
                    </div>
                    
                    {/* Téléphone */}
                    <div className="flex justify-between items-center border-b pb-2">
                      <span className="text-sm font-medium text-gray-500">Téléphone</span>
                      <span className="font-medium text-gray-900">{profile.phone}</span>
                    </div>
                    
                    {/* Nationalité */}
                    <div className="flex justify-between items-center border-b pb-2">
                      <span className="text-sm font-medium text-gray-500">Nationalité</span>
                      <span className="font-medium text-gray-900">
                        {profile.countryFlag} {profile.nationality}
                      </span>
                    </div>
                    
                    {/* Langue préférée */}
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium text-gray-500">Langue préférée</span>
                      <span className="font-medium text-gray-900">
                        {profile.language}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Informations académiques */}
                <div className="bg-gray-50 rounded-lg p-6">
                  <h3 className="text-xl font-bold text-gray-800 mb-4">Informations académiques</h3>
                  <div className="space-y-4">
                    {/* Promotion */}
                    <div className="flex justify-between items-center border-b pb-2">
                      <span className="text-sm font-medium text-gray-500">Promotion</span>
                      <span className="font-medium text-gray-900">{profile.academicInfo.promotion}</span>
                    </div>
                    
                    {/* Filière */}
                    <div className="flex justify-between items-center border-b pb-2">
                      <span className="text-sm font-medium text-gray-500">Filière</span>
                      <span className="font-medium text-gray-900">{profile.academicInfo.filiere}</span>
                    </div>
                    
                    {/* LinkedIn */}
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium text-gray-500">LinkedIn</span>
                      {profile.academicInfo.linkedin ? (
                        <a 
                          href={`https://${profile.academicInfo.linkedin}`} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="font-medium text-blue-600 hover:underline"
                        >
                          {profile.academicInfo.linkedin}
                        </a>
                      ) : (
                        <span className="text-gray-400">Non renseigné</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'historique' && (
              <div className="bg-gray-50 rounded-lg p-6">
                <h3 className="text-xl font-bold text-gray-800 mb-6">Historique académique et professionnel</h3>
                <div className="space-y-6">
                  {historiqueData.map((item, index) => (
                    <div key={index} className="flex items-start border-l-4 border-orange-500 pl-4 py-2">
                      <div className="w-20 flex-shrink-0">
                        <span className="px-3 py-1 bg-orange-100 text-orange-800 text-sm font-medium rounded-full">
                          {item.date}
                        </span>
                      </div>
                      <div className="ml-4">
                        <p className="font-medium text-gray-900">{item.event}</p>
                        <p className="text-sm text-gray-500 mt-1">Description détaillée de l'événement...</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'competences' && (
              <div className="bg-gray-50 rounded-lg p-6">
                <h3 className="text-xl font-bold text-gray-800 mb-6">Mes compétences</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {competencesData.map((categorie, index) => (
                    <div key={index} className="bg-white rounded-lg p-4 shadow-sm">
                      <h4 className="font-bold text-gray-800 mb-3">{categorie.categorie}</h4>
                      <ul className="space-y-2">
                        {categorie.competences.map((competence, idx) => (
                          <li key={idx} className="flex items-center">
                            <span className="w-2 h-2 bg-orange-500 rounded-full mr-3"></span>
                            <span className="text-gray-700">{competence}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Utilise ton Footer existant */}
      <Footer />
    </div>
  );
};

export default ViewProfilUser;