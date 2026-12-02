import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../environments/environment';

export interface CreateTripRequest {
  departureCity: string;
  nationality: string;
  adults: number;
  children: number;
  budget: number;
  currency: string;
  duration: number;
  travelPeriod: string;
  travelStyle: string;
  destinationScope: string;
  interests: string[];
  preferredDestination?: string;
}

export interface TripResponse {
  id: string;
  departureCity: string;
  nationality: string;
  adults: number;
  children: number;
  budget: number;
  currency: string;
  duration: number;
  travelPeriod: string;
  travelStyle: string;
  destinationScope: string;
  interests: string[];
  preferredDestination?: string;
  createdAt: string;
}

export interface RecommendationTravelFormalities {
  nationalityCode: string | null;
  destinationCode: string;
  visaRequirement: 'VISA_REQUIRED' | 'VISA_ON_ARRIVAL' | 'E_VISA' | 'VISA_FREE' | 'TRANSIT_ONLY' | 'UNKNOWN';
  maximumStayDays?: number | null;
  passportValidityMonths?: number | null;
  passportBlankPages?: number | null;
  vaccinationRequirements?: string | null;
  healthRequirements?: string | null;
  additionalRequirements?: string | null;
  sourceName?: string | null;
  sourceUrl?: string | null;
  verifiedAt?: string | null;
  validUntil?: string | null;
  dataStatus: string;
  informationStatus: 'VERIFIED' | 'EXPIRED' | 'NOT_VERIFIED';
  advisory: string;
}

export interface RecommendationCostComponent {
  category: 'ACCOMMODATION' | 'MEALS' | 'LOCAL_TRANSPORT' | 'ACTIVITIES' | 'OTHER' | string;
  amount: number | null;
  currency: string | null;
  pricingBasis: 'PER_PERSON_PER_DAY' | 'PER_PERSON_PER_TRIP' | 'PER_TRIP' | string;
  dataStatus: 'VERIFIED' | 'INDICATIVE' | 'UNKNOWN' | string;
  estimatedAmount: number | null;
  sourceName?: string | null;
  sourceUrl?: string | null;
  verifiedAt?: string | null;
  notes?: string | null;
}

export interface RecommendationCostCoverage {
  mode: 'COMPONENT_ESTIMATE' | 'COMPONENT_SNAPSHOT' | 'LEGACY_DAILY_BUDGET' | string;
  configuredComponents?: number;
  verifiedComponents?: number;
  requiredVerifiedCategories?: string[];
  missingOrUnverifiedRequiredCategories?: string[];
  currencyComparable?: boolean;
  scoreEligible?: boolean;
  excludedCategories?: string[];
  excludedReason?: string;
  message?: string;
}

export interface Recommendation {
  id: string;
  destinationId: number;
  city: string;
  country: string;
  countryCode?: string;
  score: number;
  scoreBreakdown?: {
    interests: number;
    budget: number;
    travelStyle: number;
    preferredDestination: number;
  };
  estimatedTripBudget: number | null;
  estimatedStayCost?: number | null;
  currency: string | null;
  costBreakdown?: RecommendationCostComponent[];
  costCoverage?: RecommendationCostCoverage;
  requestedBudget?: number;
  requestedBudgetCurrency?: string;
  budgetStatus: 'WITHIN_BUDGET' | 'OVER_BUDGET_ESTIMATE' | 'CURRENCY_NOT_COMPARABLE' | 'PARTIAL_ESTIMATE_NOT_USED_IN_SCORE' | string;
  explanation: string;
  matchedInterests: string[];
  estimateBasis?: string;
  estimateLimitations?: string;
  notEvaluatedCriteria?: string[];
  latitude?: number | null;
  longitude?: number | null;
  generatedAt: string;
  travelFormalities?: RecommendationTravelFormalities;
}

export interface Destination {
  id: number;
  city: string;
  country: string;
  countryCode: string;
  description: string;
  estimatedDailyBudget: number;
  currency: string;
  tags: string[];
  latitude: number | null;
  longitude: number | null;
}


export interface CatalogItem {
  id?: number; name?: string; category?: string; description?: string;
  latitude?: number | null; longitude?: number | null;
  estimatedCost?: number | null; estimatedAmount?: number | null;
  estimatedDurationMinutes?: number | null; currency?: string | null;
  dataStatus?: string; sourceName?: string | null; sourceUrl?: string | null;
  suitableForFamilies?: boolean; minAgeYears?: number | null;
  componentKey?: string; label?: string; pricingBasis?: string;
  month?: number; seasonType?: string; summary?: string;
}

export interface DestinationCatalog {
  destination: Record<string, unknown>;
  attractions: CatalogItem[];
  activities: CatalogItem[];
  budget: CatalogItem[];
  seasons: CatalogItem[];
  dataPolicy: string;
}

export interface ItineraryItem {
  id: number;
  sequence: number;
  type: 'ATTRACTION' | 'ACTIVITY' | string;
  title: string;
  description?: string | null;
  estimatedDurationMinutes?: number | null;
  estimatedCost?: number | null;
  currency?: string | null;
  dataStatus?: string;
  sourceName?: string | null;
  sourceUrl?: string | null;
  priceVerificationStatus?: string;
  preferenceReason?: string | null;
}

export interface ItineraryDay {
  id: number;
  dayNumber: number;
  title: string;
  summary: string;
  items: ItineraryItem[];
}

export interface ItineraryResponse {
  id: string;
  tripId: string;
  destinationId: number;
  title: string;
  city: string;
  country: string;
  countryCode: string;
  days: ItineraryDay[];
  planningWarnings: string[];
  estimateDisclaimer: string;
  planningPolicy: string;
  recommendationEligibility?: {
    candidateCount: number;
    eligibleCount: number;
    excludedCount: number;
    policy: string;
  };
}

export interface AdminCatalogItem {
  itemType: 'ACTIVITY' | 'ATTRACTION';
  id: number;
  countryCode: string;
  country: string;
  city: string;
  name: string;
  category: string;
  description: string;
  latitude: number | null;
  longitude: number | null;
  estimatedDurationMinutes: number | null;
  estimatedCost: number | null;
  currency: string | null;
  dataStatus: string;
  sourceName: string | null;
  sourceUrl: string | null;
  sourceType: string | null;
  sourceScope: string | null;
  verificationNotes: string | null;
  verifiedCoreFields: string[];
  latestEventId: number | null;
  latestEventStatus: string | null;
  latestEventSourceName: string | null;
  latestEventSourceUrl: string | null;
  latestEventNotes: string | null;
  latestVerifiedBy: string | null;
  latestVerifiedAt: string | null;
  verificationEventCount: number;
}

export interface AdminCatalogResponse {
  items: AdminCatalogItem[];
  total: number;
  fullyVerifiedCount: number;
  partiallyVerifiedCount: number;
  unverifiedCount: number;
  requiredCoreFields: string[];
  policy: string;
}

export interface CatalogVerificationPayload {
  verificationStatus: 'VERIFIED' | 'PARTIALLY_VERIFIED';
  verifiedFields: string[];
  sourceName: string;
  sourceUrl: string;
  verificationNotes: string;
}


export type TravelVisaRequirement =
  | 'VISA_REQUIRED' | 'VISA_ON_ARRIVAL' | 'E_VISA' | 'VISA_FREE' | 'TRANSIT_ONLY' | 'UNKNOWN';

export interface TravelFormalitiesRule {
  id: number;
  nationality_iso_code: string;
  destination_iso_code: string;
  visa_requirement: TravelVisaRequirement;
  maximum_stay_days: number | null;
  passport_validity_months: number | null;
  passport_blank_pages: number | null;
  vaccination_requirements: string | null;
  health_requirements: string | null;
  additional_requirements: string | null;
  source_name: string;
  source_url: string;
  source_authority_level: 'OFFICIAL_GOVERNMENT' | 'GOVERNMENT_TRAVEL_ADVICE' | 'IATA_REFERENCE' | 'OTHER';
  verified_at: string | null;
  valid_until: string | null;
  data_status: 'VERIFIED' | 'REVIEW_REQUIRED' | 'REJECTED';
  verification_notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface TravelFormalitiesCoverage {
  country_count: number; total_pairs: number; verified_current: number;
  expired: number; review_required: number; rejected: number; missing: number;
  verified_coverage_percent: number;
}
export interface TravelFormalitiesCoverageRow {
  nationality_code: string; nationality_name: string; destination_code: string; destination_name: string;
  requirement_id: number | null; visa_requirement: TravelVisaRequirement | null;
  stored_status: string | null; source_authority_level: string | null; source_name: string | null;
  source_url: string | null; verified_at: string | null; valid_until: string | null;
  coverage_status: 'MISSING' | 'EXPIRED' | 'REVIEW_REQUIRED' | 'VERIFIED' | 'REJECTED';
}
export interface TravelFormalitiesImportBatch {
  id: number; source_label: string; imported_by: string; total_rows: number;
  inserted_rows: number; duplicate_rows: number; created_at: string;
}
export interface TravelFormalitiesImportResult {
  batchId: number; totalRows: number; insertedRows: number; duplicateRows: number;
  duplicates: { nationalityCode: string; destinationCode: string }[]; status: string;
}
export interface TravelFormalitiesImportRule extends TravelFormalitiesPayload {
  sourceAuthorityLevel: 'OFFICIAL_GOVERNMENT' | 'GOVERNMENT_TRAVEL_ADVICE' | 'IATA_REFERENCE' | 'OTHER';
}
export interface TravelFormalitiesPayload {
  nationalityCode: string;
  destinationCode: string;
  visaRequirement: TravelVisaRequirement;
  maximumStayDays: number | null;
  passportValidityMonths: number | null;
  passportBlankPages: number | null;
  vaccinationRequirements: string;
  healthRequirements: string;
  additionalRequirements: string;
  sourceName: string;
  sourceUrl: string;
  validityDays: number | null;
  verificationNotes: string;
  sourceAuthorityLevel?: 'OFFICIAL_GOVERNMENT' | 'GOVERNMENT_TRAVEL_ADVICE' | 'IATA_REFERENCE' | 'OTHER';
}

export interface TravelFormalitiesAuditEvent {
  id: number;
  requirement_id: number;
  action: 'CREATED' | 'UPDATED' | 'VERIFIED' | 'REJECTED' | 'IMPORTED';
  actor: string;
  reason: string | null;
  before_snapshot: Record<string, unknown> | null;
  after_snapshot: Record<string, unknown> | null;
  created_at: string;
}

export interface TravelFormalitiesDecision {
  reason: string;
}

export interface AiItineraryGuideResponse {
  overview: string;
  dayGuidance: { dayNumber: number; focus: string; rationale: string }[];
  reminders: string[];
  disclaimer: string;
}

@Injectable({ providedIn: 'root' })
export class TripService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.apiUrl;

  private adminHeaders(credentials: string): HttpHeaders {
    return new HttpHeaders({ Authorization: 'Basic ' + btoa(credentials) });
  }

  /** GET /api/v1/admin/catalog/items : queue de vérification, protégée par HTTP Basic. */
  getAdminCatalog(credentials: string): Promise<AdminCatalogResponse> {
    return firstValueFrom(this.http.get<AdminCatalogResponse>(
      `${this.apiUrl}/admin/catalog/items`,
      { headers: this.adminHeaders(credentials) }
    ));
  }

  /** POST /api/v1/admin/catalog/{type}/{id}/verifications : snapshot des valeurs courantes. */
  verifyCatalogItem(
    item: AdminCatalogItem,
    payload: CatalogVerificationPayload,
    credentials: string
  ): Promise<Record<string, unknown>> {
    const type = item.itemType === 'ATTRACTION' ? 'attractions' : 'activities';
    return firstValueFrom(this.http.post<Record<string, unknown>>(
      `${this.apiUrl}/admin/catalog/${type}/${item.id}/verifications`,
      payload,
      { headers: this.adminHeaders(credentials) }
    ));
  }


  /** Admin: liste les règles de formalités de voyage. */
  getAdminTravelFormalities(credentials: string, filters: { nationality?: string; destination?: string; status?: string } = {}): Promise<TravelFormalitiesRule[]> {
    let params: Record<string, string> = {};
    if (filters.nationality) params['nationality'] = filters.nationality;
    if (filters.destination) params['destination'] = filters.destination;
    if (filters.status && filters.status !== 'ALL') params['status'] = filters.status;
    return firstValueFrom(this.http.get<TravelFormalitiesRule[]>(
      `${this.apiUrl}/admin/travel-formalities`,
      { headers: this.adminHeaders(credentials), params }
    ));
  }

  /** Admin: crée une règle en statut REVIEW_REQUIRED. */
  createTravelFormalities(payload: TravelFormalitiesPayload, credentials: string): Promise<TravelFormalitiesRule> {
    return firstValueFrom(this.http.post<TravelFormalitiesRule>(
      `${this.apiUrl}/admin/travel-formalities`, payload,
      { headers: this.adminHeaders(credentials) }
    ));
  }

  /** Admin: modifie une règle et la renvoie en revue. */
  updateTravelFormalities(id: number, payload: TravelFormalitiesPayload, credentials: string): Promise<TravelFormalitiesRule> {
    return firstValueFrom(this.http.put<TravelFormalitiesRule>(
      `${this.apiUrl}/admin/travel-formalities/${id}`, payload,
      { headers: this.adminHeaders(credentials) }
    ));
  }

  verifyTravelFormalities(id: number, reason: string, credentials: string): Promise<TravelFormalitiesRule> {
    return firstValueFrom(this.http.post<TravelFormalitiesRule>(
      `${this.apiUrl}/admin/travel-formalities/${id}/verify`, { reason },
      { headers: this.adminHeaders(credentials) }
    ));
  }

  rejectTravelFormalities(id: number, reason: string, credentials: string): Promise<TravelFormalitiesRule> {
    return firstValueFrom(this.http.post<TravelFormalitiesRule>(
      `${this.apiUrl}/admin/travel-formalities/${id}/reject`, { reason },
      { headers: this.adminHeaders(credentials) }
    ));
  }

  getTravelFormalitiesHistory(id: number, credentials: string): Promise<TravelFormalitiesAuditEvent[]> {
    return firstValueFrom(this.http.get<TravelFormalitiesAuditEvent[]>(
      `${this.apiUrl}/admin/travel-formalities/${id}/history`,
      { headers: this.adminHeaders(credentials) }
    ));
  }


  getTravelFormalitiesCoverage(credentials: string): Promise<TravelFormalitiesCoverage> {
    return firstValueFrom(this.http.get<TravelFormalitiesCoverage>(`${this.apiUrl}/admin/travel-formalities/coverage`, { headers: this.adminHeaders(credentials) }));
  }
  getTravelFormalitiesCoverageMatrix(credentials: string, filters: { nationality?: string; destination?: string; limit?: number } = {}): Promise<TravelFormalitiesCoverageRow[]> {
    const params: Record<string, string> = { limit: String(filters.limit ?? 200) };
    if (filters.nationality) params['nationality'] = filters.nationality;
    if (filters.destination) params['destination'] = filters.destination;
    return firstValueFrom(this.http.get<TravelFormalitiesCoverageRow[]>(`${this.apiUrl}/admin/travel-formalities/coverage/matrix`, { headers: this.adminHeaders(credentials), params }));
  }
  importTravelFormalities(sourceLabel: string, rules: TravelFormalitiesImportRule[], credentials: string): Promise<TravelFormalitiesImportResult> {
    return firstValueFrom(this.http.post<TravelFormalitiesImportResult>(`${this.apiUrl}/admin/travel-formalities/bulk-import`, { sourceLabel, rules }, { headers: this.adminHeaders(credentials) }));
  }
  getTravelFormalitiesImports(credentials: string): Promise<TravelFormalitiesImportBatch[]> {
    return firstValueFrom(this.http.get<TravelFormalitiesImportBatch[]>(`${this.apiUrl}/admin/travel-formalities/imports`, { headers: this.adminHeaders(credentials) }));
  }

  /** GET /api/v1/destinations */
  getDestinations(): Promise<Destination[]> {
    return firstValueFrom(
      this.http.get<Destination[]>(`${this.apiUrl}/destinations`)
    );
  }

  /** GET /api/v1/destinations/{cityId}/catalog : détails du catalogue d'une ville. */
  getDestinationCatalog(cityId: number): Promise<DestinationCatalog> {
    return firstValueFrom(
      this.http.get<DestinationCatalog>(`${this.apiUrl}/destinations/${cityId}/catalog`)
    );
  }

  /** POST /api/v1/trips : crée et persiste une demande de voyage. */
  createTrip(request: CreateTripRequest): Promise<TripResponse> {
    return firstValueFrom(
      this.http.post<TripResponse>(`${this.apiUrl}/trips`, request)
    );
  }

  /** GET /api/v1/trips/{id} : récupère une demande de voyage. */
  getTrip(tripId: string): Promise<TripResponse> {
    return firstValueFrom(
      this.http.get<TripResponse>(`${this.apiUrl}/trips/${encodeURIComponent(tripId)}`)
    );
  }

  /** POST /api/v1/trips/{id}/recommendations : calcule et sauvegarde les recommandations. */
  generateRecommendations(tripId: string): Promise<Recommendation[]> {
    return firstValueFrom(
      this.http.post<Recommendation[]>(
        `${this.apiUrl}/trips/${encodeURIComponent(tripId)}/recommendations`,
        null
      )
    );
  }

  /** GET /api/v1/trips/{id}/recommendations : relit les recommandations sauvegardées. */
  getRecommendations(tripId: string): Promise<Recommendation[]> {
    return firstValueFrom(
      this.http.get<Recommendation[]>(
        `${this.apiUrl}/trips/${encodeURIComponent(tripId)}/recommendations`
      )
    );
  }

  /** POST /api/v1/trips/{id}/itinerary?destinationId=... : génère un itinéraire déterministe. */
  generateItinerary(tripId: string, destinationId: number): Promise<ItineraryResponse> {
    return firstValueFrom(
      this.http.post<ItineraryResponse>(
        `${this.apiUrl}/trips/${encodeURIComponent(tripId)}/itinerary`,
        null,
        { params: { destinationId: String(destinationId) } }
      )
    );
  }

  /** POST /api/v1/itineraries/{id}/ai-guide : demande le guide IA facultatif. */
  generateAiGuide(itineraryId: string): Promise<AiItineraryGuideResponse> {
    return firstValueFrom(
      this.http.post<AiItineraryGuideResponse>(
        `${this.apiUrl}/itineraries/${encodeURIComponent(itineraryId)}/ai-guide`,
        null
      )
    );
  }
}
