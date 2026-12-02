import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { TripService, Recommendation, DestinationCatalog, ItineraryResponse, AiItineraryGuideResponse, AdminCatalogItem, AdminCatalogResponse, TravelFormalitiesRule, TravelFormalitiesPayload, TravelFormalitiesAuditEvent, TravelVisaRequirement, TravelFormalitiesCoverage, TravelFormalitiesCoverageRow, TravelFormalitiesImportBatch, TravelFormalitiesImportRule } from './trip.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.component.html'
})
export class AppComponent {
  private readonly tripService = inject(TripService);
  adminMode = signal(false);
  adminUsername = '';
  adminPassword = '';
  adminCredentials = signal('');
  adminCatalog = signal<AdminCatalogResponse | null>(null);
  adminSelectedItem = signal<AdminCatalogItem | null>(null);
  adminLoading = signal(false);
  adminSaving = signal(false);
  adminError = signal('');
  adminSuccess = signal('');
  adminSearch = '';
  adminTypeFilter = 'ALL';
  adminStatusFilter = 'ALL';
  adminSourceName = '';
  adminSourceUrl = '';
  adminVerificationNotes = '';
  adminFieldSelection: Record<string, boolean> = {};
  readonly adminCoreFields = [
    { key: 'name', label: 'Nom', value: (item: AdminCatalogItem) => item.name },
    { key: 'category', label: 'Catégorie', value: (item: AdminCatalogItem) => item.category },
    { key: 'description', label: 'Description', value: (item: AdminCatalogItem) => item.description },
    { key: 'latitude', label: 'Latitude', value: (item: AdminCatalogItem) => item.latitude },
    { key: 'longitude', label: 'Longitude', value: (item: AdminCatalogItem) => item.longitude },
    { key: 'estimated_duration_minutes', label: 'Durée (minutes)', value: (item: AdminCatalogItem) => item.estimatedDurationMinutes }
  ];

  formalitiesRules = signal<TravelFormalitiesRule[]>([]);
  formalitiesLoading = signal(false);
  formalitiesSaving = signal(false);
  formalitiesError = signal('');
  formalitiesSuccess = signal('');
  formalitiesSelectedId = signal<number | null>(null);
  formalitiesHistory = signal<TravelFormalitiesAuditEvent[]>([]);
  formalitiesHistoryLoading = signal(false);
  formalitiesDecisionReason = '';
  formalitiesCoverage = signal<TravelFormalitiesCoverage | null>(null);
  formalitiesCoverageRows = signal<TravelFormalitiesCoverageRow[]>([]);
  formalitiesImports = signal<TravelFormalitiesImportBatch[]>([]);
  formalitiesImportJson = '';
  formalitiesImportSourceLabel = '';
  formalitiesImporting = signal(false);
  formalitiesCoverageNationality = '';
  formalitiesCoverageDestination = '';
  formalitiesFilters = { nationality: '', destination: '', status: 'ALL' };
  formalitiesForm = {
    nationalityCode: '', destinationCode: '', visaRequirement: 'UNKNOWN' as TravelVisaRequirement,
    maximumStayDays: null as number | null, passportValidityMonths: null as number | null,
    passportBlankPages: null as number | null, vaccinationRequirements: '',
    healthRequirements: '', additionalRequirements: '', sourceName: '', sourceUrl: '',
    validityDays: 180 as number | null, verificationNotes: '', sourceAuthorityLevel: 'OTHER' as 'OFFICIAL_GOVERNMENT' | 'GOVERNMENT_TRAVEL_ADVICE' | 'IATA_REFERENCE' | 'OTHER'
  };
  readonly visaRequirementOptions = [
    { value: 'UNKNOWN', label: 'Inconnu / non confirmé' },
    { value: 'VISA_REQUIRED', label: 'Visa obligatoire' },
    { value: 'VISA_ON_ARRIVAL', label: 'Visa à l’arrivée' },
    { value: 'E_VISA', label: 'Visa électronique' },
    { value: 'VISA_FREE', label: 'Exemption de visa' },
    { value: 'TRANSIT_ONLY', label: 'Transit uniquement' }
  ];

  recommendations: Recommendation[] = [];
  selectedCatalog = signal<DestinationCatalog | null>(null);
  catalogLoading = signal(false);
  catalogError = signal('');
  readonly criterionLabels: Record<string, string> = {
    interests: 'Correspondance avec vos intérêts',
    budget: 'Adéquation du budget',
    travelStyle: 'Style de voyage',
    preferredDestination: 'Destination préférée'
  };
  readonly notEvaluatedLabels: Record<string, string> = {
    nationality_and_entry_formalities: 'Nationalité et formalités d’entrée',
    travel_period_and_seasonality: 'Période et saisonnalité',
    departure_transport_cost: 'Coût du transport depuis le départ',
    destination_scope: 'Périmètre géographique demandé'
  };
  errorMessage = signal('');
  createdTripId = signal<string | null>(null);
  activeTab = signal('Découvrir');
  showResults = signal(false);
  isGenerating = signal(false);
  mobileMenuOpen = signal(false);
  itinerary = signal<ItineraryResponse | null>(null);
  itineraryLoading = signal(false);
  itineraryError = signal('');
  aiGuide = signal<AiItineraryGuideResponse | null>(null);
  aiGuideLoading = signal(false);
  aiGuideError = signal('');

  departureCity = 'Dakar, Sénégal';
  nationality = 'SN';
  adults = 2;
  children = 0;
  budget = 1500000;
  duration = 7;
  travelPeriod = 'Dates flexibles';
  travelStyle = 'En couple';
  destinationScope = 'Afrique et monde';
  selectedInterests = ['Plage', 'Culture', 'Gastronomie'];

  readonly interests = [
    'Plage', 'Culture', 'Gastronomie', 'Nature', 'Aventure',
    'Shopping', 'Détente', 'Vie nocturne', 'Activités enfants'
  ];



  openAdmin(): void {
    this.adminMode.set(true);
    this.activeTab.set('Administration');
    this.adminError.set('');
    setTimeout(() => document.getElementById('catalog-admin')?.scrollIntoView({ behavior: 'smooth' }), 0);
  }

  async loadAdminCatalog(): Promise<void> {
    if (!this.adminUsername.trim() || !this.adminPassword) {
      this.adminError.set('Renseignez les identifiants administrateur configurés sur le backend.');
      return;
    }
    this.adminLoading.set(true);
    this.adminError.set('');
    this.adminSuccess.set('');
    const credentials = this.adminUsername.trim() + ':' + this.adminPassword;
    try {
      const catalog = await this.tripService.getAdminCatalog(credentials);
      this.adminCredentials.set(credentials);
      this.adminCatalog.set(catalog);
      this.adminSelectedItem.set(null);
      await this.loadTravelFormalities();
    } catch (error: any) {
      this.adminError.set(error?.status === 401 || error?.status === 403
        ? 'Accès refusé. Vérifiez les identifiants administrateur.'
        : error?.error?.detail || error?.error?.message || 'Impossible de charger le catalogue administrateur.');
    } finally {
      this.adminLoading.set(false);
    }
  }

  get filteredAdminItems(): AdminCatalogItem[] {
    const items = this.adminCatalog()?.items ?? [];
    const query = this.adminSearch.trim().toLocaleLowerCase();
    return items.filter(item => {
      const matchesQuery = !query || [item.name, item.city, item.country, item.category]
        .some(value => (value ?? '').toLocaleLowerCase().includes(query));
      const matchesType = this.adminTypeFilter === 'ALL' || item.itemType === this.adminTypeFilter;
      const count = item.verifiedCoreFields?.length ?? 0;
      const status = count === 6 ? 'VERIFIED' : count > 0 ? 'PARTIAL' : 'UNVERIFIED';
      const matchesStatus = this.adminStatusFilter === 'ALL' || status === this.adminStatusFilter;
      return matchesQuery && matchesType && matchesStatus;
    });
  }

  selectAdminItem(item: AdminCatalogItem): void {
    this.adminSelectedItem.set(item);
    this.adminError.set('');
    this.adminSuccess.set('');
    this.adminSourceName = item.sourceName || item.latestEventSourceName || '';
    this.adminSourceUrl = item.sourceUrl || item.latestEventSourceUrl || '';
    this.adminVerificationNotes = '';
    this.adminFieldSelection = Object.fromEntries(
      this.adminCoreFields.map(field => [field.key, false])
    );
  }

  toggleAdminField(field: string, checked: boolean): void {
    this.adminFieldSelection = { ...this.adminFieldSelection, [field]: checked };
  }

  async submitCatalogVerification(): Promise<void> {
    const item = this.adminSelectedItem();
    const verifiedFields = Object.entries(this.adminFieldSelection)
      .filter(([, checked]) => checked).map(([field]) => field);
    if (!item || !verifiedFields.length) {
      this.adminError.set('Sélectionnez au moins un champ que vous avez réellement contrôlé.');
      return;
    }
    if (!this.adminSourceName.trim() || !this.adminSourceUrl.trim() || !this.adminVerificationNotes.trim()) {
      this.adminError.set('La source, son URL et les notes de vérification sont obligatoires.');
      return;
    }
    const merged = new Set([...(item.verifiedCoreFields ?? []), ...verifiedFields]);
    const verificationStatus = merged.size === 6 ? 'VERIFIED' : 'PARTIALLY_VERIFIED';
    this.adminSaving.set(true);
    this.adminError.set('');
    this.adminSuccess.set('');
    try {
      await this.tripService.verifyCatalogItem(item, {
        verificationStatus,
        verifiedFields,
        sourceName: this.adminSourceName.trim(),
        sourceUrl: this.adminSourceUrl.trim(),
        verificationNotes: this.adminVerificationNotes.trim()
      }, this.adminCredentials());
      await this.loadAdminCatalog();
      this.adminSuccess.set('Vérification enregistrée. Le statut est recalculé à partir des valeurs et de l’historique.');
      const refreshed = this.adminCatalog()?.items.find(candidate =>
        candidate.itemType === item.itemType && candidate.id === item.id
      );
      if (refreshed) this.selectAdminItem(refreshed);
    } catch (error: any) {
      this.adminError.set(error?.error?.detail || error?.error?.message || 'Échec de l’enregistrement de la vérification.');
    } finally {
      this.adminSaving.set(false);
    }
  }

  adminFieldValue(field: { key: string; label: string; value: (item: AdminCatalogItem) => unknown }, item: AdminCatalogItem): string {
    const value = field.value(item);
    return value == null || value === '' ? 'Valeur absente' : String(value);
  }


  async loadTravelFormalities(): Promise<void> {
    if (!this.adminCredentials()) {
      this.formalitiesError.set('Connectez-vous d’abord à l’espace administrateur.');
      return;
    }
    this.formalitiesLoading.set(true);
    this.formalitiesError.set('');
    try {
      const rules = await this.tripService.getAdminTravelFormalities(this.adminCredentials(), this.formalitiesFilters);
      this.formalitiesRules.set(rules);
      const [coverage, matrix, imports] = await Promise.all([
        this.tripService.getTravelFormalitiesCoverage(this.adminCredentials()),
        this.tripService.getTravelFormalitiesCoverageMatrix(this.adminCredentials(), { nationality: this.formalitiesCoverageNationality, destination: this.formalitiesCoverageDestination, limit: 200 }),
        this.tripService.getTravelFormalitiesImports(this.adminCredentials())
      ]);
      this.formalitiesCoverage.set(coverage);
      this.formalitiesCoverageRows.set(matrix);
      this.formalitiesImports.set(imports);
    } catch (error: any) {
      this.formalitiesError.set(error?.error?.detail || error?.error?.message || 'Impossible de charger les formalités.');
    } finally {
      this.formalitiesLoading.set(false);
    }
  }

  async refreshFormalitiesCoverage(): Promise<void> {
    await this.loadTravelFormalities();
  }

  async importFormalitiesJson(): Promise<void> {
    let rules: TravelFormalitiesImportRule[];
    try {
      const parsed = JSON.parse(this.formalitiesImportJson);
      if (!Array.isArray(parsed) || parsed.length === 0 || parsed.length > 500) throw new Error('Le JSON doit être un tableau de 1 à 500 règles.');
      rules = parsed;
      for (let i = 0; i < rules.length; i++) {
        const rule = rules[i];
        if (!/^[A-Za-z]{2}$/.test(rule.nationalityCode || '') || !/^[A-Za-z]{2}$/.test(rule.destinationCode || '') || !(rule.sourceUrl || '').startsWith('https://') || !rule.sourceName || !rule.sourceAuthorityLevel) {
          throw new Error('Ligne ' + (i + 1) + ' : codes ISO, source, URL HTTPS et niveau de source obligatoires.');
        }
      }
    } catch (error: any) { this.formalitiesError.set(error?.message || 'JSON invalide.'); return; }
    if (!this.formalitiesImportSourceLabel.trim()) { this.formalitiesError.set('Donnez un nom à ce lot d’import.'); return; }
    this.formalitiesImporting.set(true); this.formalitiesError.set(''); this.formalitiesSuccess.set('');
    try {
      const result = await this.tripService.importTravelFormalities(this.formalitiesImportSourceLabel.trim(), rules, this.adminCredentials());
      this.formalitiesSuccess.set('Lot #' + result.batchId + ' importé : ' + result.insertedRows + ' nouvelle(s) règle(s), ' + result.duplicateRows + ' doublon(s). Les nouvelles règles restent en attente de vérification.');
      this.formalitiesImportJson = '';
      await this.loadTravelFormalities();
    } catch (error: any) { this.formalitiesError.set(error?.error?.detail || error?.error?.message || 'Échec de l’import.'); }
    finally { this.formalitiesImporting.set(false); }
  }
  newTravelFormalitiesRule(): void {
    this.formalitiesSelectedId.set(null);
    this.formalitiesHistory.set([]);
    this.formalitiesDecisionReason = '';
    this.formalitiesForm = {
      nationalityCode: '', destinationCode: '', visaRequirement: 'UNKNOWN',
      maximumStayDays: null, passportValidityMonths: null, passportBlankPages: null,
      vaccinationRequirements: '', healthRequirements: '', additionalRequirements: '',
      sourceName: '', sourceUrl: '', validityDays: 180, verificationNotes: '', sourceAuthorityLevel: 'OTHER'
    };
    this.formalitiesError.set('');
    this.formalitiesSuccess.set('');
  }

  editTravelFormalities(rule: TravelFormalitiesRule): void {
    this.formalitiesSelectedId.set(rule.id);
    this.formalitiesDecisionReason = '';
    this.formalitiesForm = {
      nationalityCode: rule.nationality_iso_code,
      destinationCode: rule.destination_iso_code,
      visaRequirement: rule.visa_requirement,
      maximumStayDays: rule.maximum_stay_days,
      passportValidityMonths: rule.passport_validity_months,
      passportBlankPages: rule.passport_blank_pages,
      vaccinationRequirements: rule.vaccination_requirements || '',
      healthRequirements: rule.health_requirements || '',
      additionalRequirements: rule.additional_requirements || '',
      sourceName: rule.source_name,
      sourceUrl: rule.source_url,
      validityDays: rule.valid_until ? Math.max(1, Math.ceil((new Date(rule.valid_until).getTime() - Date.now()) / 86400000)) : null,
      verificationNotes: rule.verification_notes || '',
      sourceAuthorityLevel: rule.source_authority_level || 'OTHER'
    };
    this.formalitiesError.set('');
    this.formalitiesSuccess.set('');
    void this.loadTravelFormalitiesHistory(rule.id);
  }

  async saveTravelFormalities(): Promise<void> {
    const form = this.formalitiesForm;
    if (!/^[A-Za-z]{2}$/.test(form.nationalityCode) || !/^[A-Za-z]{2}$/.test(form.destinationCode)) {
      this.formalitiesError.set('Utilisez les codes ISO alpha-2 pour la nationalité et la destination (ex. SN, FR).');
      return;
    }
    if (!form.sourceName.trim() || !/^https:\/\/.+/i.test(form.sourceUrl.trim())) {
      this.formalitiesError.set('Une source et une URL HTTPS sont obligatoires.');
      return;
    }
    const payload: TravelFormalitiesPayload = {
      ...form,
      nationalityCode: form.nationalityCode.toUpperCase(),
      destinationCode: form.destinationCode.toUpperCase(),
      sourceName: form.sourceName.trim(),
      sourceUrl: form.sourceUrl.trim(),
      vaccinationRequirements: form.vaccinationRequirements.trim(),
      healthRequirements: form.healthRequirements.trim(),
      additionalRequirements: form.additionalRequirements.trim(),
      verificationNotes: form.verificationNotes.trim(),
      sourceAuthorityLevel: form.sourceAuthorityLevel || 'OTHER'
    };
    this.formalitiesSaving.set(true);
    this.formalitiesError.set('');
    this.formalitiesSuccess.set('');
    try {
      const id = this.formalitiesSelectedId();
      if (id) await this.tripService.updateTravelFormalities(id, payload, this.adminCredentials());
      else await this.tripService.createTravelFormalities(payload, this.adminCredentials());
      this.formalitiesSuccess.set('Règle enregistrée en attente de vérification. Elle n’est pas encore considérée comme fiable pour conseiller un voyageur.');
      await this.loadTravelFormalities();
      this.formalitiesSelectedId.set(null);
    } catch (error: any) {
      this.formalitiesError.set(error?.error?.detail || error?.error?.message || 'Échec de l’enregistrement. Vérifiez notamment que cette paire nationalité/destination n’existe pas déjà.');
    } finally {
      this.formalitiesSaving.set(false);
    }
  }

  async decideTravelFormalities(action: 'verify' | 'reject'): Promise<void> {
    const id = this.formalitiesSelectedId();
    const reason = this.formalitiesDecisionReason.trim();
    if (!id || !reason) {
      this.formalitiesError.set('Sélectionnez une règle et indiquez le motif de votre décision.');
      return;
    }
    this.formalitiesSaving.set(true);
    this.formalitiesError.set('');
    this.formalitiesSuccess.set('');
    try {
      if (action === 'verify') await this.tripService.verifyTravelFormalities(id, reason, this.adminCredentials());
      else await this.tripService.rejectTravelFormalities(id, reason, this.adminCredentials());
      this.formalitiesSuccess.set(action === 'verify' ? 'Règle vérifiée et publiée.' : 'Règle rejetée.');
      await this.loadTravelFormalities();
      const updated = this.formalitiesRules().find(rule => rule.id === id);
      if (updated) this.editTravelFormalities(updated);
    } catch (error: any) {
      this.formalitiesError.set(error?.error?.detail || error?.error?.message || 'La décision n’a pas pu être enregistrée.');
    } finally {
      this.formalitiesSaving.set(false);
    }
  }

  async loadTravelFormalitiesHistory(id: number): Promise<void> {
    this.formalitiesHistoryLoading.set(true);
    try {
      this.formalitiesHistory.set(await this.tripService.getTravelFormalitiesHistory(id, this.adminCredentials()));
    } catch (error: any) {
      this.formalitiesError.set(error?.error?.detail || 'Impossible de charger l’historique.');
    } finally {
      this.formalitiesHistoryLoading.set(false);
    }
  }


  visaRequirementLabel(value?: string): string {
    const labels: Record<string, string> = {
      VISA_REQUIRED: 'Visa obligatoire',
      VISA_ON_ARRIVAL: 'Visa à l’arrivée',
      E_VISA: 'Visa électronique',
      VISA_FREE: 'Exemption de visa indiquée par la source vérifiée',
      TRANSIT_ONLY: 'Transit uniquement',
      UNKNOWN: 'Régime de visa inconnu'
    };
    return labels[value || 'UNKNOWN'] || 'Régime de visa inconnu';
  }

  formalitiesStatusLabel(status?: string): string {
    if (status === 'VERIFIED') return 'Informations vérifiées';
    if (status === 'EXPIRED') return 'Informations expirées';
    return 'À confirmer';
  }

  toggleInterest(interest: string): void {
    this.selectedInterests = this.selectedInterests.includes(interest)
      ? this.selectedInterests.filter(item => item !== interest)
      : [...this.selectedInterests, interest];
  }

  async generateRecommendations(): Promise<void> {
    this.errorMessage.set('');
    this.itinerary.set(null);
    this.itineraryError.set('');
    this.aiGuide.set(null);
    this.aiGuideError.set('');
    this.selectedCatalog.set(null);
    if (!this.departureCity.trim() || !this.nationality.trim() || this.budget <= 0 || this.duration < 1) {
      this.errorMessage.set('Veuillez vérifier votre ville de départ, votre nationalité, votre budget et la durée du séjour.');
      return;
    }
    this.isGenerating.set(true);
    this.showResults.set(false);
    try {
      const trip = await this.tripService.createTrip({
        departureCity: this.departureCity.trim(),
        nationality: this.nationality.trim(),
        adults: this.adults,
        children: this.children,
        budget: this.budget,
        currency: 'XOF',
        duration: this.duration,
        travelPeriod: this.travelPeriod,
        travelStyle: this.travelStyle,
        destinationScope: this.destinationScope,
        interests: this.selectedInterests
      });
      this.createdTripId.set(trip.id);
      this.recommendations = await this.tripService.generateRecommendations(trip.id);
      this.showResults.set(true);
      setTimeout(() => document.getElementById('recommendations')?.scrollIntoView({ behavior: 'smooth' }), 0);
    } catch (error: any) {
      const apiDetail = error?.error?.detail || error?.error?.message;
      this.errorMessage.set(apiDetail || 'Impossible de contacter le serveur. Vérifiez que le backend fonctionne sur http://localhost:8080.');
    } finally {
      this.isGenerating.set(false);
    }
  }

  async openDestinationCatalog(destination: Recommendation): Promise<void> {
    this.selectedCatalog.set(null);
    this.catalogError.set('');
    this.catalogLoading.set(true);
    try {
      const catalog = await this.tripService.getDestinationCatalog(destination.destinationId);
      this.selectedCatalog.set(catalog);
      setTimeout(() => document.getElementById('destination-catalog')?.scrollIntoView({ behavior: 'smooth' }), 0);
    } catch (error: any) {
      this.catalogError.set(error?.error?.detail || error?.error?.message || 'Impossible de charger le catalogue de cette destination.');
    } finally {
      this.catalogLoading.set(false);
    }
  }

  closeDestinationCatalog(): void { this.selectedCatalog.set(null); }

  async generateItinerary(destination: Recommendation): Promise<void> {
    const tripId = this.createdTripId();
    if (!tripId) {
      this.itineraryError.set('Créez d’abord un voyage avant de générer un itinéraire.');
      return;
    }
    this.itineraryLoading.set(true);
    this.itineraryError.set('');
    this.itinerary.set(null);
    this.aiGuide.set(null);
    this.aiGuideError.set('');
    try {
      const result = await this.tripService.generateItinerary(tripId, destination.destinationId);
      this.itinerary.set(result);
      setTimeout(() => document.getElementById('generated-itinerary')?.scrollIntoView({ behavior: 'smooth' }), 0);
    } catch (error: any) {
      this.itineraryError.set(error?.error?.detail || error?.error?.message || 'Impossible de générer cet itinéraire. Vérifiez que le backend est à jour.');
    } finally {
      this.itineraryLoading.set(false);
    }
  }

  async generateAiGuide(): Promise<void> {
    const itineraryId = this.itinerary()?.id;
    if (!itineraryId) return;
    this.aiGuideLoading.set(true);
    this.aiGuideError.set('');
    this.aiGuide.set(null);
    try {
      this.aiGuide.set(await this.tripService.generateAiGuide(itineraryId));
    } catch (error: any) {
      this.aiGuideError.set(error?.error?.detail || error?.error?.message || 'Le guide IA est indisponible. Vérifiez que APP_AI_ENABLED=true et que le fournisseur IA est configuré côté backend.');
    } finally {
      this.aiGuideLoading.set(false);
    }
  }

  dataStatusLabel(status?: string): string {
    if (status === 'VERIFIED') return 'Vérifié';
    if (status === 'UNVERIFIED') return 'Non vérifié';
    if (status === 'ESTIMATED') return 'Estimatif';
    return status || 'Statut non renseigné';
  }

  formatDuration(minutes?: number): string {
    if (minutes == null) return 'Durée non renseignée';
    const hours = Math.floor(minutes / 60);
    const remaining = minutes % 60;
    return hours ? `${hours} h${remaining ? ` ${remaining} min` : ''}` : `${minutes} min`;
  }

  scoreEntries(destination: Recommendation): { key: string; label: string; value: number }[] {
    return Object.entries(destination.scoreBreakdown ?? {}).map(([key, value]) => ({
      key,
      label: this.criterionLabels[key] ?? key,
      value
    }));
  }

  notEvaluatedLabelsFor(destination: Recommendation): string[] {
    return (destination.notEvaluatedCriteria ?? []).map(key => this.notEvaluatedLabels[key] ?? key);
  }

  budgetStatusLabel(status: string): string {
    if (status === 'WITHIN_BUDGET') return 'Dans le budget estimé';
    if (status === 'OVER_BUDGET_ESTIMATE') return 'Au-dessus du budget estimé';
    if (status === 'CURRENCY_NOT_COMPARABLE') return 'Comparaison impossible : devises différentes';
    if (status === 'PARTIAL_ESTIMATE_NOT_USED_IN_SCORE') return 'Estimation partielle · exclue du score';
    if (status === 'INDICATIVE_NOT_USED_IN_SCORE') return 'Estimation indicative · exclue du score';
    if (status === 'ESTIMATE_NOT_AVAILABLE') return 'Estimation indisponible';
    return 'Budget à vérifier';
  }

  costCategoryLabel(category: string): string {
    const labels: Record<string, string> = {
      ACCOMMODATION: 'Hébergement',
      MEALS: 'Repas',
      LOCAL_TRANSPORT: 'Transport local',
      ACTIVITIES: 'Activités',
      OTHER: 'Autres dépenses',
      FLIGHTS: 'Vols internationaux',
      VISA: 'Frais de visa',
      INSURANCE: 'Assurance voyage'
    };
    return labels[category] || category;
  }

  pricingBasisLabel(basis: string): string {
    const labels: Record<string, string> = {
      PER_PERSON_PER_DAY: 'Par personne / jour',
      PER_PERSON_PER_TRIP: 'Par personne / séjour',
      PER_TRIP: 'Forfait groupe / séjour'
    };
    return labels[basis] || basis;
  }

  costComponentStatusLabel(status: string): string {
    if (status === 'VERIFIED') return 'Vérifié';
    if (status === 'INDICATIVE') return 'Indicatif';
    return 'Non disponible';
  }

  excludedCostCategoryLabels(categories: string[]): string {
    return categories.map(category => this.costCategoryLabel(category).toLowerCase()).join(', ');
  }

  destinationImage(city: string): string {
    const images: Record<string, string> = {
      Zanzibar: 'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=1000&q=85',
      Marrakech: 'https://images.unsplash.com/photo-1539020140153-e479b8c22e70?auto=format&fit=crop&w=1000&q=85',
      'Le Cap': 'https://images.unsplash.com/photo-1580060839134-75a5edca2e99?auto=format&fit=crop&w=1000&q=85'
    };
    return images[city] || 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1000&q=85';
  }


  selectTab(tab: string): void {
    this.activeTab.set(tab);
    this.mobileMenuOpen.set(false);
    if (tab === 'Mon voyage') {
      document.getElementById('planner')?.scrollIntoView({ behavior: 'smooth' });
    } else if (tab === 'Découvrir') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  startOver(): void {
    this.showResults.set(false);
    document.getElementById('planner')?.scrollIntoView({ behavior: 'smooth' });
  }
}
