/**
 * Service de gestion des lauréats - Connexion au backend Django
 * ==============================================================
 */

import { apiGet, PaginatedResponse } from './api.config';

/**
 * Interface pour un lauréat dans la liste
 */
export interface LaureatListItem {
  id: number;
  nom: string;
  prenom: string;
  name?: string;
  specialite: string;
  entreprise: string;
  promotion: string;
  localisation: string;
  photoUrl?: string;
  country?: string;
  countryFlag?: string;
  position?: string;
}

/**
 * Réponse de l'API pour la liste des lauréats
 */
export interface LaureatsResponse {
  count: number;
  next: string | null;
  results: LaureatListItem[];
}

/**
 * Filtres pour la recherche de lauréats
 */
export interface LaureatsFilters {
  search?: string;
  promo?: string;
  specialite?: string;
  page?: number;
  limit?: number;
}

/**
 * Service pour gérer les lauréats
 */
export class LaureatsService {
  
  /**
   * Récupère la liste des lauréats avec filtres
   * GET /api/laureats/
   */
  static async getLaureats(filters: LaureatsFilters = {}): Promise<LaureatsResponse> {
    const params = new URLSearchParams();
    
    if (filters.search) params.append('search', filters.search);
    if (filters.promo) params.append('promo', filters.promo);
    if (filters.specialite) params.append('specialite', filters.specialite);
    if (filters.page) params.append('page', filters.page.toString());
    if (filters.limit) params.append('limit', filters.limit.toString());
    
    const queryString = params.toString();
    const endpoint = `/laureats/${queryString ? `?${queryString}` : ''}`;
    
    // L'endpoint est public (AllowAny), pas d'auth requise
    return apiGet<LaureatsResponse>(endpoint, false);
  }

  /**
   * Récupère un lauréat par son ID (profil détaillé)
   * GET /api/laureats/{userId}/profile/
   */
  static async getLaureatById(userId: number): Promise<LaureatListItem | null> {
    try {
      const response = await apiGet<LaureatListItem>(`/laureats/${userId}/profile/`, true);
      return response;
    } catch (error) {
      console.error(`Erreur lors de la récupération du lauréat ${userId}:`, error);
      return null;
    }
  }

  /**
   * Récupère les promotions disponibles pour les filtres
   */
  static async getPromotions(): Promise<string[]> {
    // Les promotions sont générées dynamiquement (années)
    const currentYear = new Date().getFullYear();
    const promotions: string[] = [];
    
    for (let year = currentYear; year >= 2010; year--) {
      promotions.push(year.toString());
    }
    
    return promotions;
  }

  /**
   * Récupère les spécialités pour les filtres
   */
  static async getSpecialites(): Promise<{ id: number; code: string; intitule: string; is_active?: boolean }[]> {
    try {
      const response = await apiGet<PaginatedResponse<{ id: number; code: string; intitule: string; is_active?: boolean }>>('/specialites/');
      return response.results;
    } catch (error) {
      console.error('Erreur lors de la récupération des spécialités:', error);
      return [];
    }
  }
}

export default LaureatsService;
