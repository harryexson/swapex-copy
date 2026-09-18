import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, AlertCircle, ArrowRight, ArrowLeft, FileText, User, Car, DollarSign, MapPin, Calendar } from "lucide-react";
import SignaturePad from "./SignaturePad";

export default function AgreementWizard({ offer, vehicle1, vehicle2, currentUser, onComplete, onCancel }) {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    // Party 1 (Offerer) Information
    party_1_name: offer.offered_by === currentUser.email ? currentUser.full_name : '',
    party_1_email: offer.offered_by,
    party_1_phone: offer.offered_by === currentUser.email ? currentUser.phone : '',
    party_1_address: '',
    party_1_city: '',
    party_1_state: '',
    party_1_zip: '',
    
    // Party 2 (Receiver) Information
    party_2_name: offer.offered_to === currentUser.email ? currentUser.full_name : '',
    party_2_email: offer.offered_to,
    party_2_phone: offer.offered_to === currentUser.email ? currentUser.phone : '',
    party_2_address: '',
    party_2_city: '',
    party_2_state: '',
    party_2_zip: '',
    
    // Vehicle 1 (Offered Vehicle) Details
    vehicle_1_id: vehicle1.id,
    vehicle_1_make: vehicle1.make,
    vehicle_1_model: vehicle1.model,
    vehicle_1_year: vehicle1.year,
    vehicle_1_vin: vehicle1.vin,
    vehicle_1_mileage: vehicle1.mileage,
    vehicle_1_color: vehicle1.color,
    vehicle_1_value: offer.terms?.vehicle_1_value || vehicle1.estimated_value || 0,
    
    // Vehicle 2 (Requested Vehicle) Details
    vehicle_2_id: vehicle2.id,
    vehicle_2_make: vehicle2.make,
    vehicle_2_model: vehicle2.model,
    vehicle_2_year: vehicle2.year,
    vehicle_2_vin: vehicle2.vin,
    vehicle_2_mileage: vehicle2.mileage,
    vehicle_2_color: vehicle2.color,
    vehicle_2_value: offer.terms?.vehicle_2_value || vehicle2.estimated_value || 0,
    
    // Swap Terms
    cash_adjustment: offer.terms?.cash_adjustment || 0,
    cash_payer: offer.terms?.cash_payer || 'none',
    swap_location: offer.terms?.swap_location || '',
    swap_date: offer.terms?.swap_date || '',
    payment_method: 'cash',
    additional_terms: offer.terms?.notes || '',
    
    // Disclosures & Acknowledgments
    as_is_acknowledged: false,
    title_transfer_acknowledged: false,
    liability_acknowledged: false,
    inspection_acknowledged: false,
    
    // Signatures
    party_1_signature: '',
    party_2_signature: '',
    witness_name: '',
    witness_contact: '',
    witness_signature: '',
  });

  const [errors, setErrors] = useState({});

  const steps = [
    { number: 1, title: 'Personal Information', icon: User, description: 'Your contact details' },
    { number: 2, title: 'Vehicle Details', icon: Car, description: 'Confirm vehicle information' },
    { number: 3, title: 'Swap Terms', icon: DollarSign, description: 'Financial and logistics' },
    { number: 4, title: 'Review & Sign', icon: FileText, description: 'Final review and signature' },
  ];

  const calculateProgress = () => {
    return (currentStep / steps.length) * 100;
  };

  const updateField = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error for this field
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }));
    }
  };

  const validateStep = (step) => {
    const newErrors = {};
    
    if (step === 1) {
      // Validate personal information
      const isParty1 = offer.offered_by === currentUser.email;
      const prefix = isParty1 ? 'party_1' : 'party_2';
      
      if (!formData[`${prefix}_name`]) newErrors[`${prefix}_name`] = 'Name is required';
      if (!formData[`${prefix}_phone`]) newErrors[`${prefix}_phone`] = 'Phone is required';
      if (!formData[`${prefix}_address`]) newErrors[`${prefix}_address`] = 'Address is required';
      if (!formData[`${prefix}_city`]) newErrors[`${prefix}_city`] = 'City is required';
      if (!formData[`${prefix}_state`]) newErrors[`${prefix}_state`] = 'State is required';
      if (!formData[`${prefix}_zip`]) newErrors[`${prefix}_zip`] = 'ZIP code is required';
    }
    
    if (step === 2) {
      // Validate vehicle values
      if (formData.vehicle_1_value <= 0) newErrors.vehicle_1_value = 'Vehicle value must be greater than 0';
      if (formData.vehicle_2_value <= 0) newErrors.vehicle_2_value = 'Vehicle value must be greater than 0';
    }
    
    if (step === 3) {
      // Validate swap terms
      if (!formData.swap_location) newErrors.swap_location = 'Swap location is required';
      if (!formData.swap_date) newErrors.swap_date = 'Swap date is required';
      if (formData.cash_adjustment > 0 && formData.cash_payer === 'none') {
        newErrors.cash_payer = 'Please specify who pays the cash adjustment';
      }
    }
    
    if (step === 4) {
      // Validate acknowledgments and signature
      if (!formData.as_is_acknowledged) newErrors.as_is_acknowledged = 'You must acknowledge the AS-IS condition';
      if (!formData.title_transfer_acknowledged) newErrors.title_transfer_acknowledged = 'You must acknowledge title transfer';
      if (!formData.liability_acknowledged) newErrors.liability_acknowledged = 'You must acknowledge liability terms';
      if (!formData.inspection_acknowledged) newErrors.inspection_acknowledged = 'You must acknowledge inspection opportunity';
      
      const isParty1 = offer.offered_by === currentUser.email;
      const signatureField = isParty1 ? 'party_1_signature' : 'party_2_signature';
      if (!formData[signatureField]) newErrors[signatureField] = 'Signature is required';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      if (currentStep < steps.length) {
        setCurrentStep(currentStep + 1);
      }
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = () => {
    if (validateStep(currentStep)) {
      // Calculate complete terms
      const terms = {
        vehicle_1_value: formData.vehicle_1_value,
        vehicle_2_value: formData.vehicle_2_value,
        cash_adjustment: formData.cash_adjustment,
        cash_payer: formData.cash_payer,
        swap_location: formData.swap_location,
        swap_date: formData.swap_date,
        payment_method: formData.payment_method,
        notes: formData.additional_terms,
      };
      
      onComplete(formData, terms);
    }
  };

  const isParty1 = offer.offered_by === currentUser.email;
  const myPrefix = isParty1 ? 'party_1' : 'party_2';
  const otherPrefix = isParty1 ? 'party_2' : 'party_1';

  return (
    <div className="space-y-6">
      {/* Progress Bar */}
      <Card className="border-none shadow-lg">
        <CardContent className="pt-6">
          <div className="mb-4">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium text-slate-700">
                Step {currentStep} of {steps.length}
              </span>
              <span className="text-sm text-slate-500">
                {Math.round(calculateProgress())}% Complete
              </span>
            </div>
            <Progress value={calculateProgress()} className="h-2" />
          </div>
          
          <div className="grid grid-cols-4 gap-4">
            {steps.map((step) => {
              const Icon = step.icon;
              const isCompleted = step.number < currentStep;
              const isCurrent = step.number === currentStep;
              
              return (
                <div
                  key={step.number}
                  className={`text-center ${isCurrent ? 'opacity-100' : isCompleted ? 'opacity-100' : 'opacity-50'}`}
                >
                  <div className={`w-12 h-12 rounded-full mx-auto mb-2 flex items-center justify-center ${
                    isCompleted ? 'bg-emerald-500' :
                    isCurrent ? 'bg-[#26C090]' :
                    'bg-slate-200'
                  }`}>
                    {isCompleted ? (
                      <CheckCircle2 className="w-6 h-6 text-white" />
                    ) : (
                      <Icon className={`w-6 h-6 ${isCurrent ? 'text-white' : 'text-slate-500'}`} />
                    )}
                  </div>
                  <p className={`text-xs font-medium ${isCurrent ? 'text-slate-900' : 'text-slate-600'}`}>
                    {step.title}
                  </p>
                  <p className="text-xs text-slate-500">{step.description}</p>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Step Content */}
      <Card className="border-none shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {React.createElement(steps[currentStep - 1].icon, { className: "w-6 h-6 text-[#26C090]" })}
            {steps[currentStep - 1].title}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Step 1: Personal Information */}
          {currentStep === 1 && (
            <div className="space-y-6">
              <Alert>
                <AlertCircle className="w-4 h-4" />
                <AlertDescription>
                  Please provide your accurate contact information. This will be used in the legal agreement.
                </AlertDescription>
              </Alert>

              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-slate-900">Your Information</h3>
                
                <div>
                  <Label>Full Legal Name *</Label>
                  <Input
                    value={formData[`${myPrefix}_name`]}
                    onChange={(e) => updateField(`${myPrefix}_name`, e.target.value)}
                    className={`mt-1 ${errors[`${myPrefix}_name`] ? 'border-red-500' : ''}`}
                  />
                  {errors[`${myPrefix}_name`] && (
                    <p className="text-sm text-red-600 mt-1">{errors[`${myPrefix}_name`]}</p>
                  )}
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label>Phone Number *</Label>
                    <Input
                      type="tel"
                      value={formData[`${myPrefix}_phone`]}
                      onChange={(e) => updateField(`${myPrefix}_phone`, e.target.value)}
                      className={`mt-1 ${errors[`${myPrefix}_phone`] ? 'border-red-500' : ''}`}
                    />
                    {errors[`${myPrefix}_phone`] && (
                      <p className="text-sm text-red-600 mt-1">{errors[`${myPrefix}_phone`]}</p>
                    )}
                  </div>
                  <div>
                    <Label>Email Address</Label>
                    <Input
                      type="email"
                      value={formData[`${myPrefix}_email`]}
                      disabled
                      className="mt-1 bg-slate-50"
                    />
                  </div>
                </div>

                <div>
                  <Label>Street Address *</Label>
                  <Input
                    value={formData[`${myPrefix}_address`]}
                    onChange={(e) => updateField(`${myPrefix}_address`, e.target.value)}
                    placeholder="123 Main Street"
                    className={`mt-1 ${errors[`${myPrefix}_address`] ? 'border-red-500' : ''}`}
                  />
                  {errors[`${myPrefix}_address`] && (
                    <p className="text-sm text-red-600 mt-1">{errors[`${myPrefix}_address`]}</p>
                  )}
                </div>

                <div className="grid md:grid-cols-3 gap-4">
                  <div>
                    <Label>City *</Label>
                    <Input
                      value={formData[`${myPrefix}_city`]}
                      onChange={(e) => updateField(`${myPrefix}_city`, e.target.value)}
                      className={`mt-1 ${errors[`${myPrefix}_city`] ? 'border-red-500' : ''}`}
                    />
                    {errors[`${myPrefix}_city`] && (
                      <p className="text-sm text-red-600 mt-1">{errors[`${myPrefix}_city`]}</p>
                    )}
                  </div>
                  <div>
                    <Label>State *</Label>
                    <Input
                      value={formData[`${myPrefix}_state`]}
                      onChange={(e) => updateField(`${myPrefix}_state`, e.target.value)}
                      placeholder="CA"
                      className={`mt-1 ${errors[`${myPrefix}_state`] ? 'border-red-500' : ''}`}
                    />
                    {errors[`${myPrefix}_state`] && (
                      <p className="text-sm text-red-600 mt-1">{errors[`${myPrefix}_state`]}</p>
                    )}
                  </div>
                  <div>
                    <Label>ZIP Code *</Label>
                    <Input
                      value={formData[`${myPrefix}_zip`]}
                      onChange={(e) => updateField(`${myPrefix}_zip`, e.target.value)}
                      className={`mt-1 ${errors[`${myPrefix}_zip`] ? 'border-red-500' : ''}`}
                    />
                    {errors[`${myPrefix}_zip`] && (
                      <p className="text-sm text-red-600 mt-1">{errors[`${myPrefix}_zip`]}</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Vehicle Details */}
          {currentStep === 2 && (
            <div className="space-y-6">
              <Alert>
                <Car className="w-4 h-4" />
                <AlertDescription>
                  Review and confirm the vehicle information. Agreed values will be used in the legal agreement.
                </AlertDescription>
              </Alert>

              <div className="grid md:grid-cols-2 gap-6">
                {/* Vehicle 1 */}
                <div className="p-6 bg-slate-50 rounded-xl space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-slate-900">Your Vehicle</h3>
                    <Badge>Vehicle 1</Badge>
                  </div>
                  
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-slate-600">Make/Model:</span>
                      <span className="font-medium">{vehicle1.make} {vehicle1.model}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Year:</span>
                      <span className="font-medium">{vehicle1.year}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">VIN:</span>
                      <span className="font-mono text-xs">{vehicle1.vin}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Mileage:</span>
                      <span className="font-medium">{vehicle1.mileage.toLocaleString()} mi</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Color:</span>
                      <span className="font-medium capitalize">{vehicle1.color}</span>
                    </div>
                  </div>

                  <div>
                    <Label>Agreed Value (USD) *</Label>
                    <Input
                      type="number"
                      value={formData.vehicle_1_value}
                      onChange={(e) => updateField('vehicle_1_value', parseFloat(e.target.value) || 0)}
                      className={`mt-1 ${errors.vehicle_1_value ? 'border-red-500' : ''}`}
                    />
                    {errors.vehicle_1_value && (
                      <p className="text-sm text-red-600 mt-1">{errors.vehicle_1_value}</p>
                    )}
                  </div>
                </div>

                {/* Vehicle 2 */}
                <div className="p-6 bg-slate-50 rounded-xl space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-slate-900">Their Vehicle</h3>
                    <Badge>Vehicle 2</Badge>
                  </div>
                  
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-slate-600">Make/Model:</span>
                      <span className="font-medium">{vehicle2.make} {vehicle2.model}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Year:</span>
                      <span className="font-medium">{vehicle2.year}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">VIN:</span>
                      <span className="font-mono text-xs">{vehicle2.vin}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Mileage:</span>
                      <span className="font-medium">{vehicle2.mileage.toLocaleString()} mi</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Color:</span>
                      <span className="font-medium capitalize">{vehicle2.color}</span>
                    </div>
                  </div>

                  <div>
                    <Label>Agreed Value (USD) *</Label>
                    <Input
                      type="number"
                      value={formData.vehicle_2_value}
                      onChange={(e) => updateField('vehicle_2_value', parseFloat(e.target.value) || 0)}
                      className={`mt-1 ${errors.vehicle_2_value ? 'border-red-500' : ''}`}
                    />
                    {errors.vehicle_2_value && (
                      <p className="text-sm text-red-600 mt-1">{errors.vehicle_2_value}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Value Difference Indicator */}
              {formData.vehicle_1_value > 0 && formData.vehicle_2_value > 0 && (
                <Alert className={Math.abs(formData.vehicle_1_value - formData.vehicle_2_value) > 1000 ? 'border-orange-200 bg-orange-50' : 'border-blue-200 bg-blue-50'}>
                  <DollarSign className="w-4 h-4" />
                  <AlertDescription>
                    {formData.vehicle_1_value > formData.vehicle_2_value ? (
                      <span>Your vehicle is valued <strong>${(formData.vehicle_1_value - formData.vehicle_2_value).toLocaleString()}</strong> higher. You may want to request a cash adjustment.</span>
                    ) : formData.vehicle_2_value > formData.vehicle_1_value ? (
                      <span>Their vehicle is valued <strong>${(formData.vehicle_2_value - formData.vehicle_1_value).toLocaleString()}</strong> higher. You may need to provide a cash adjustment.</span>
                    ) : (
                      <span>Vehicles are equally valued. No cash adjustment needed.</span>
                    )}
                  </AlertDescription>
                </Alert>
              )}
            </div>
          )}

          {/* Step 3: Swap Terms */}
          {currentStep === 3 && (
            <div className="space-y-6">
              <div>
                <Label>Cash Adjustment (if applicable)</Label>
                <Input
                  type="number"
                  value={formData.cash_adjustment}
                  onChange={(e) => updateField('cash_adjustment', parseFloat(e.target.value) || 0)}
                  placeholder="0"
                  className="mt-1"
                />
                <p className="text-xs text-slate-500 mt-1">
                  Enter the cash difference if vehicles have unequal values
                </p>
              </div>

              {formData.cash_adjustment > 0 && (
                <div>
                  <Label>Who Pays the Cash Adjustment? *</Label>
                  <div className="grid grid-cols-2 gap-4 mt-2">
                    <button
                      type="button"
                      onClick={() => updateField('cash_payer', 'offerer')}
                      className={`p-4 border-2 rounded-lg transition-all ${
                        formData.cash_payer === 'offerer'
                          ? 'border-[#26C090] bg-[#26C090]/10'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <p className="font-medium">I Pay</p>
                      <p className="text-sm text-slate-600">Party 1 pays {formData[`${myPrefix}_name`] || 'you'}</p>
                    </button>
                    <button
                      type="button"
                      onClick={() => updateField('cash_payer', 'receiver')}
                      className={`p-4 border-2 rounded-lg transition-all ${
                        formData.cash_payer === 'receiver'
                          ? 'border-[#26C090] bg-[#26C090]/10'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <p className="font-medium">They Pay</p>
                      <p className="text-sm text-slate-600">Party 2 pays</p>
                    </button>
                  </div>
                  {errors.cash_payer && (
                    <p className="text-sm text-red-600 mt-1">{errors.cash_payer}</p>
                  )}
                </div>
              )}

              <div>
                <Label className="flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  Swap Location *
                </Label>
                <Input
                  value={formData.swap_location}
                  onChange={(e) => updateField('swap_location', e.target.value)}
                  placeholder="e.g., DMV Parking Lot, 123 Main St, City, State"
                  className={`mt-1 ${errors.swap_location ? 'border-red-500' : ''}`}
                />
                {errors.swap_location && (
                  <p className="text-sm text-red-600 mt-1">{errors.swap_location}</p>
                )}
                <p className="text-xs text-slate-500 mt-1">
                  Choose a safe, public location for the vehicle exchange
                </p>
              </div>

              <div>
                <Label className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  Swap Date *
                </Label>
                <Input
                  type="date"
                  value={formData.swap_date}
                  onChange={(e) => updateField('swap_date', e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                  className={`mt-1 ${errors.swap_date ? 'border-red-500' : ''}`}
                />
                {errors.swap_date && (
                  <p className="text-sm text-red-600 mt-1">{errors.swap_date}</p>
                )}
              </div>

              <div>
                <Label>Additional Terms or Notes</Label>
                <Textarea
                  value={formData.additional_terms}
                  onChange={(e) => updateField('additional_terms', e.target.value)}
                  placeholder="Any special conditions or agreements..."
                  rows={4}
                  className="mt-1"
                />
              </div>
            </div>
          )}

          {/* Step 4: Review & Sign */}
          {currentStep === 4 && (
            <div className="space-y-6">
              <Alert>
                <FileText className="w-4 h-4" />
                <AlertDescription>
                  Please review the agreement summary below. By signing, you acknowledge that all information is accurate and you agree to the terms.
                </AlertDescription>
              </Alert>

              {/* Agreement Summary */}
              <div className="p-6 bg-slate-50 rounded-xl space-y-4">
                <h3 className="text-lg font-semibold text-slate-900">Agreement Summary</h3>
                
                <div className="grid md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-slate-600 mb-1">Your Vehicle</p>
                    <p className="font-medium">{vehicle1.year} {vehicle1.make} {vehicle1.model}</p>
                    <p className="text-[#1FA87C] font-bold">${formData.vehicle_1_value.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-slate-600 mb-1">Their Vehicle</p>
                    <p className="font-medium">{vehicle2.year} {vehicle2.make} {vehicle2.model}</p>
                    <p className="text-[#1FA87C] font-bold">${formData.vehicle_2_value.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-slate-600 mb-1">Swap Location</p>
                    <p className="font-medium">{formData.swap_location}</p>
                  </div>
                  <div>
                    <p className="text-slate-600 mb-1">Swap Date</p>
                    <p className="font-medium">{new Date(formData.swap_date).toLocaleDateString()}</p>
                  </div>
                </div>

                {formData.cash_adjustment > 0 && (
                  <div className="p-3 bg-amber-100 rounded-lg">
                    <p className="text-sm font-semibold text-amber-900">
                      Cash Adjustment: ${formData.cash_adjustment.toLocaleString()}
                    </p>
                    <p className="text-xs text-amber-700 mt-1">
                      Paid by: {formData.cash_payer === 'offerer' ? 'Party 1 (You)' : 'Party 2 (Them)'}
                    </p>
                  </div>
                )}
              </div>

              {/* Acknowledgments */}
              <div className="space-y-3">
                <h3 className="text-lg font-semibold text-slate-900">Required Acknowledgments</h3>
                
                <label className="flex items-start gap-3 p-4 border rounded-lg cursor-pointer hover:bg-slate-50">
                  <input
                    type="checkbox"
                    checked={formData.as_is_acknowledged}
                    onChange={(e) => updateField('as_is_acknowledged', e.target.checked)}
                    className="mt-1"
                  />
                  <div className="flex-1">
                    <p className="font-medium text-sm">AS-IS Condition</p>
                    <p className="text-xs text-slate-600">
                      I acknowledge that both vehicles are exchanged in "AS-IS" condition with no warranties.
                    </p>
                  </div>
                </label>

                <label className="flex items-start gap-3 p-4 border rounded-lg cursor-pointer hover:bg-slate-50">
                  <input
                    type="checkbox"
                    checked={formData.title_transfer_acknowledged}
                    onChange={(e) => updateField('title_transfer_acknowledged', e.target.checked)}
                    className="mt-1"
                  />
                  <div className="flex-1">
                    <p className="font-medium text-sm">Title Transfer</p>
                    <p className="text-xs text-slate-600">
                      I acknowledge my responsibility to properly transfer the vehicle title according to state law.
                    </p>
                  </div>
                </label>

                <label className="flex items-start gap-3 p-4 border rounded-lg cursor-pointer hover:bg-slate-50">
                  <input
                    type="checkbox"
                    checked={formData.liability_acknowledged}
                    onChange={(e) => updateField('liability_acknowledged', e.target.checked)}
                    className="mt-1"
                  />
                  <div className="flex-1">
                    <p className="font-medium text-sm">Liability</p>
                    <p className="text-xs text-slate-600">
                      I agree to indemnify and hold harmless the other party from any claims arising after the swap date.
                    </p>
                  </div>
                </label>

                <label className="flex items-start gap-3 p-4 border rounded-lg cursor-pointer hover:bg-slate-50">
                  <input
                    type="checkbox"
                    checked={formData.inspection_acknowledged}
                    onChange={(e) => updateField('inspection_acknowledged', e.target.checked)}
                    className="mt-1"
                  />
                  <div className="flex-1">
                    <p className="font-medium text-sm">Inspection Opportunity</p>
                    <p className="text-xs text-slate-600">
                      I acknowledge that I had the opportunity to inspect the other vehicle before signing this agreement.
                    </p>
                  </div>
                </label>

                {Object.keys(errors).some(key => key.includes('acknowledged')) && (
                  <Alert variant="destructive">
                    <AlertCircle className="w-4 h-4" />
                    <AlertDescription>
                      Please acknowledge all required terms before proceeding.
                    </AlertDescription>
                  </Alert>
                )}
              </div>

              {/* Digital Signature */}
              <div className="space-y-3">
                <h3 className="text-lg font-semibold text-slate-900">Your Signature</h3>
                <p className="text-sm text-slate-600">
                  Draw your signature in the box below. This will serve as your legal digital signature.
                </p>
                
                <SignaturePad
                  onSave={(signature) => updateField(isParty1 ? 'party_1_signature' : 'party_2_signature', signature)}
                  existingSignature={formData[isParty1 ? 'party_1_signature' : 'party_2_signature']}
                />
                
                {errors[isParty1 ? 'party_1_signature' : 'party_2_signature'] && (
                  <p className="text-sm text-red-600">{errors[isParty1 ? 'party_1_signature' : 'party_2_signature']}</p>
                )}
              </div>
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="flex gap-3 pt-6 border-t">
            {currentStep > 1 && (
              <Button
                variant="outline"
                onClick={handleBack}
                className="flex-1"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
            )}
            
            {currentStep === 1 && (
              <Button
                variant="outline"
                onClick={onCancel}
                className="flex-1"
              >
                Cancel
              </Button>
            )}

            {currentStep < steps.length ? (
              <Button
                onClick={handleNext}
                className="flex-1 bg-[#26C090] hover:bg-[#1FA87C]"
              >
                Next Step
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            ) : (
              <Button
                onClick={handleSubmit}
                className="flex-1 bg-emerald-500 hover:bg-emerald-600"
              >
                <CheckCircle2 className="w-4 h-4 mr-2" />
                Submit Agreement
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}