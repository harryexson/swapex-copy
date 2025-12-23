import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { base44 } from "@/api/base44Client";
import { Upload, X, AlertCircle, CheckCircle2, Camera, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const PHOTO_REQUIREMENTS = {
  exterior_front: { min: 3, label: "Exterior - Front Views", description: "Multiple angles showing front details" },
  exterior_rear: { min: 2, label: "Exterior - Rear Views", description: "Clear rear view from multiple angles" },
  exterior_sides: { min: 4, label: "Exterior - Side Views", description: "Both sides from multiple angles" },
  interior_front: { min: 3, label: "Interior - Front", description: "Dashboard, seats, and center console" },
  interior_rear: { min: 2, label: "Interior - Rear", description: "Back seats and cargo area" },
  dashboard: { min: 2, label: "Dashboard & Instruments", description: "Clear view of gauges and mileage" },
  tires: { min: 4, label: "All Tires & Wheels", description: "Each wheel showing condition and tread" },
  engine: { min: 2, label: "Engine Bay", description: "Engine and components" },
  special_features: { min: 0, label: "Special Features", description: "Premium features, upgrades, accessories" },
  damage_disclosure: { min: 0, label: "Condition Disclosure", description: "Any imperfections or wear" }
};

export default function SaleVehicleForm({ vehicle, onSave, onCancel, isLoading, isEdit = false }) {
  const isVerified = vehicle?.ownership_verification?.ownership_confirmed || vehicle?.status === 'active';
  const isLockedField = isEdit && isVerified;
  const [formData, setFormData] = useState(vehicle || {
    make: '',
    model: '',
    year: new Date().getFullYear(),
    vin: '',
    mileage: 0,
    color: '',
    transmission: 'automatic',
    fuel_type: 'gasoline',
    body_type: 'sedan',
    condition: 'excellent',
    description: '',
    asking_price: 0,
    features: [],
    service_history: '',
    viewing_instructions: '',
    photos: {
      exterior_front: [],
      exterior_rear: [],
      exterior_sides: [],
      interior_front: [],
      interior_rear: [],
      dashboard: [],
      tires: [],
      engine: [],
      special_features: [],
      damage_disclosure: []
    },
    disclosures: {
      accidents: false,
      accident_details: '',
      mechanical_issues: false,
      mechanical_details: '',
      modifications: false,
      modification_details: '',
      liens: false,
      lien_details: '',
      title_status: 'clean'
    },
    status: 'draft',
    location: { city: '', state: '', zip: '' },
  });

  const [uploading, setUploading] = useState(false);
  const [validationErrors, setValidationErrors] = useState([]);
  const [newFeature, setNewFeature] = useState('');

  const handleFileUpload = async (e, category) => {
    const files = Array.from(e.target.files);
    setUploading(true);
    
    try {
      const uploadPromises = files.map(file => base44.integrations.Core.UploadFile({ file }));
      const results = await Promise.all(uploadPromises);
      const urls = results.map(r => r.file_url);
      
      setFormData(prev => ({
        ...prev,
        photos: {
          ...prev.photos,
          [category]: [...(prev.photos[category] || []), ...urls]
        }
      }));
    } catch (error) {
      console.error('Upload error:', error);
    } finally {
      setUploading(false);
    }
  };

  const removePhoto = (category, index) => {
    setFormData(prev => ({
      ...prev,
      photos: {
        ...prev.photos,
        [category]: prev.photos[category].filter((_, i) => i !== index)
      }
    }));
  };

  const addFeature = () => {
    if (newFeature.trim()) {
      setFormData(prev => ({
        ...prev,
        features: [...(prev.features || []), newFeature.trim()]
      }));
      setNewFeature('');
    }
  };

  const removeFeature = (index) => {
    setFormData(prev => ({
      ...prev,
      features: prev.features.filter((_, i) => i !== index)
    }));
  };

  const validatePhotos = () => {
    const errors = [];
    Object.entries(PHOTO_REQUIREMENTS).forEach(([category, req]) => {
      const count = formData.photos[category]?.length || 0;
      if (count < req.min) {
        errors.push(`${req.label}: Need ${req.min - count} more photo(s)`);
      }
    });
    return errors;
  };

  const getTotalPhotos = () => {
    return Object.values(formData.photos).reduce((sum, arr) => sum + (arr?.length || 0), 0);
  };

  const getRequiredPhotos = () => {
    return Object.values(PHOTO_REQUIREMENTS).reduce((sum, req) => sum + req.min, 0);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const photoErrors = validatePhotos();
    
    if (photoErrors.length > 0) {
      setValidationErrors(photoErrors);
      return;
    }

    if (!formData.asking_price || formData.asking_price <= 0) {
      setValidationErrors(['Please provide your asking price']);
      return;
    }

    setValidationErrors([]);
    onSave(formData);
  };

  const totalPhotos = getTotalPhotos();
  const requiredPhotos = getRequiredPhotos();
  const photoProgress = (totalPhotos / requiredPhotos) * 100;

  return (
    <Card className="border-none shadow-xl">
      <CardHeader className="bg-gradient-to-r from-amber-500/10 to-amber-600/10">
        <CardTitle className="text-2xl flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Star className="w-6 h-6 text-amber-500" />
            {vehicle ? 'Edit Premium Listing' : 'Create Premium Listing'}
          </span>
          <Badge variant={totalPhotos >= requiredPhotos ? "default" : "secondary"} className="text-sm">
            {totalPhotos} / {requiredPhotos} photos
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-6">
        {isLockedField && (
          <Alert className="mb-6 border-blue-200 bg-blue-50">
            <AlertCircle className="w-4 h-4 text-blue-600" />
            <AlertDescription className="text-blue-800">
              <strong>Core vehicle information is locked:</strong> Make, Model, Year, and VIN cannot be changed as they are matched with your vehicle history report. To update these fields, contact support with verification documents.
            </AlertDescription>
          </Alert>
        )}
        
        <Alert className="mb-6 border-amber-200 bg-amber-50">
          <AlertCircle className="w-4 h-4 text-amber-600" />
          <AlertDescription className="text-amber-800">
            <strong>Premium Marketplace Standards:</strong> This is an exclusive platform for immaculate vehicles. Please provide comprehensive photos and complete, honest information. Listings that don't meet our quality standards may be removed.
          </AlertDescription>
        </Alert>

        {validationErrors.length > 0 && (
          <Alert variant="destructive" className="mb-6">
            <AlertCircle className="w-4 h-4" />
            <AlertDescription>
              <ul className="list-disc ml-4">
                {validationErrors.map((error, i) => <li key={i}>{error}</li>)}
              </ul>
            </AlertDescription>
          </Alert>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Basic Info */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Vehicle Information</h3>
            <div className="grid md:grid-cols-3 gap-4">
              <div>
                <Label className="flex items-center gap-2">
                  Make * 
                  {isLockedField && <Badge variant="secondary" className="text-xs">Locked</Badge>}
                </Label>
                <Input
                  value={formData.make}
                  onChange={(e) => setFormData({...formData, make: e.target.value})}
                  required
                  disabled={isLockedField}
                  className="mt-1"
                />
              </div>
              <div>
                <Label className="flex items-center gap-2">
                  Model *
                  {isLockedField && <Badge variant="secondary" className="text-xs">Locked</Badge>}
                </Label>
                <Input
                  value={formData.model}
                  onChange={(e) => setFormData({...formData, model: e.target.value})}
                  required
                  disabled={isLockedField}
                  className="mt-1"
                />
              </div>
              <div>
                <Label className="flex items-center gap-2">
                  Year *
                  {isLockedField && <Badge variant="secondary" className="text-xs">Locked</Badge>}
                </Label>
                <Input
                  type="number"
                  value={formData.year}
                  onChange={(e) => setFormData({...formData, year: parseInt(e.target.value)})}
                  required
                  disabled={isLockedField}
                  className="mt-1"
                />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4 mt-4">
              <div>
                <Label className="flex items-center gap-2">
                  VIN *
                  {isLockedField && <Badge variant="secondary" className="text-xs">Locked</Badge>}
                </Label>
                <Input
                  value={formData.vin}
                  onChange={(e) => setFormData({...formData, vin: e.target.value.toUpperCase()})}
                  required
                  disabled={isLockedField}
                  maxLength={17}
                  className="mt-1"
                />
              </div>
              <div>
                <Label>Current Mileage *</Label>
                <Input
                  type="number"
                  value={formData.mileage}
                  onChange={(e) => setFormData({...formData, mileage: parseInt(e.target.value)})}
                  required
                  className="mt-1"
                />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4 mt-4">
              <div>
                <Label>Asking Price (USD) *</Label>
                <Input
                  type="number"
                  value={formData.asking_price}
                  onChange={(e) => setFormData({...formData, asking_price: parseFloat(e.target.value)})}
                  required
                  min="0"
                  step="100"
                  placeholder="25000"
                  className="mt-1"
                />
              </div>
              <div>
                <Label>Color</Label>
                <Input
                  value={formData.color}
                  onChange={(e) => setFormData({...formData, color: e.target.value})}
                  className="mt-1"
                />
              </div>
            </div>
          </div>

          {/* Vehicle Details */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Details</h3>
            <div className="grid md:grid-cols-4 gap-4">
              <div>
                <Label>Body Type</Label>
                <Select value={formData.body_type} onValueChange={(value) => setFormData({...formData, body_type: value})}>
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="sedan">Sedan</SelectItem>
                    <SelectItem value="suv">SUV</SelectItem>
                    <SelectItem value="truck">Truck</SelectItem>
                    <SelectItem value="sports_car">Sports Car</SelectItem>
                    <SelectItem value="luxury">Luxury</SelectItem>
                    <SelectItem value="coupe">Coupe</SelectItem>
                    <SelectItem value="convertible">Convertible</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Transmission</Label>
                <Select value={formData.transmission} onValueChange={(value) => setFormData({...formData, transmission: value})}>
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="automatic">Automatic</SelectItem>
                    <SelectItem value="manual">Manual</SelectItem>
                    <SelectItem value="cvt">CVT</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Fuel Type</Label>
                <Select value={formData.fuel_type} onValueChange={(value) => setFormData({...formData, fuel_type: value})}>
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="gasoline">Gasoline</SelectItem>
                    <SelectItem value="diesel">Diesel</SelectItem>
                    <SelectItem value="electric">Electric</SelectItem>
                    <SelectItem value="hybrid">Hybrid</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Condition</Label>
                <Select value={formData.condition} onValueChange={(value) => setFormData({...formData, condition: value})}>
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="excellent">Excellent</SelectItem>
                    <SelectItem value="very_good">Very Good</SelectItem>
                    <SelectItem value="good">Good</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Features */}
          <div>
            <Label>Special Features & Upgrades</Label>
            <div className="flex gap-2 mt-2">
              <Input
                value={newFeature}
                onChange={(e) => setNewFeature(e.target.value)}
                placeholder="e.g., Leather seats, Navigation system, Sunroof"
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addFeature())}
              />
              <Button type="button" onClick={addFeature} variant="outline">
                Add
              </Button>
            </div>
            {formData.features && formData.features.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {formData.features.map((feature, index) => (
                  <Badge key={index} variant="secondary" className="gap-1">
                    {feature}
                    <X 
                      className="w-3 h-3 cursor-pointer" 
                      onClick={() => removeFeature(index)}
                    />
                  </Badge>
                ))}
              </div>
            )}
          </div>

          {/* Description */}
          <div>
            <Label>Detailed Description</Label>
            <Textarea
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
              rows={6}
              placeholder="Provide a comprehensive description of your vehicle. Include details about its history, condition, maintenance, and what makes it special..."
              className="mt-1"
            />
          </div>

          {/* Service History */}
          <div>
            <Label>Maintenance & Service History</Label>
            <Textarea
              value={formData.service_history}
              onChange={(e) => setFormData({...formData, service_history: e.target.value})}
              rows={4}
              placeholder="Detail your vehicle's maintenance history, recent services, and any upgrades or repairs..."
              className="mt-1"
            />
          </div>

          {/* Location */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Location & Viewing</h3>
            <div className="grid md:grid-cols-3 gap-4 mb-4">
              <div>
                <Label>City</Label>
                <Input
                  value={formData.location?.city || ''}
                  onChange={(e) => setFormData({...formData, location: {...formData.location, city: e.target.value}})}
                  className="mt-1"
                />
              </div>
              <div>
                <Label>State</Label>
                <Input
                  value={formData.location?.state || ''}
                  onChange={(e) => setFormData({...formData, location: {...formData.location, state: e.target.value}})}
                  maxLength={2}
                  placeholder="CA"
                  className="mt-1"
                />
              </div>
              <div>
                <Label>ZIP Code</Label>
                <Input
                  value={formData.location?.zip || ''}
                  onChange={(e) => setFormData({...formData, location: {...formData.location, zip: e.target.value}})}
                  className="mt-1"
                />
              </div>
            </div>
            <div>
              <Label>Viewing Instructions</Label>
              <Textarea
                value={formData.viewing_instructions}
                onChange={(e) => setFormData({...formData, viewing_instructions: e.target.value})}
                rows={2}
                placeholder="How should interested buyers schedule a viewing? Include your preferred contact method and availability..."
                className="mt-1"
              />
            </div>
          </div>

          {/* Required Disclosures */}
          <div>
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-amber-500" />
              Required Disclosures
            </h3>
            <div className="space-y-4 bg-slate-50 p-6 rounded-xl">
              <div>
                <Label>Title Status</Label>
                <Select 
                  value={formData.disclosures.title_status} 
                  onValueChange={(value) => setFormData({
                    ...formData,
                    disclosures: {...formData.disclosures, title_status: value}
                  })}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="clean">Clean Title</SelectItem>
                    <SelectItem value="salvage">Salvage</SelectItem>
                    <SelectItem value="rebuilt">Rebuilt</SelectItem>
                    <SelectItem value="flood">Flood Damage</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-start gap-3">
                <Checkbox
                  checked={formData.disclosures.accidents}
                  onCheckedChange={(checked) => setFormData({
                    ...formData,
                    disclosures: {...formData.disclosures, accidents: checked}
                  })}
                />
                <div className="flex-1">
                  <Label>Vehicle has been in an accident</Label>
                  {formData.disclosures.accidents && (
                    <Textarea
                      placeholder="Please describe the accident(s) and repairs made..."
                      value={formData.disclosures.accident_details}
                      onChange={(e) => setFormData({
                        ...formData,
                        disclosures: {...formData.disclosures, accident_details: e.target.value}
                      })}
                      className="mt-2"
                    />
                  )}
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Checkbox
                  checked={formData.disclosures.mechanical_issues}
                  onCheckedChange={(checked) => setFormData({
                    ...formData,
                    disclosures: {...formData.disclosures, mechanical_issues: checked}
                  })}
                />
                <div className="flex-1">
                  <Label>Known mechanical issues</Label>
                  {formData.disclosures.mechanical_issues && (
                    <Textarea
                      placeholder="Please describe any mechanical problems..."
                      value={formData.disclosures.mechanical_details}
                      onChange={(e) => setFormData({
                        ...formData,
                        disclosures: {...formData.disclosures, mechanical_details: e.target.value}
                      })}
                      className="mt-2"
                    />
                  )}
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Checkbox
                  checked={formData.disclosures.modifications}
                  onCheckedChange={(checked) => setFormData({
                    ...formData,
                    disclosures: {...formData.disclosures, modifications: checked}
                  })}
                />
                <div className="flex-1">
                  <Label>Vehicle has modifications</Label>
                  {formData.disclosures.modifications && (
                    <Textarea
                      placeholder="List all modifications made to the vehicle..."
                      value={formData.disclosures.modification_details}
                      onChange={(e) => setFormData({
                        ...formData,
                        disclosures: {...formData.disclosures, modification_details: e.target.value}
                      })}
                      className="mt-2"
                    />
                  )}
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Checkbox
                  checked={formData.disclosures.liens}
                  onCheckedChange={(checked) => setFormData({
                    ...formData,
                    disclosures: {...formData.disclosures, liens: checked}
                  })}
                />
                <div className="flex-1">
                  <Label>Outstanding liens or loans on vehicle</Label>
                  {formData.disclosures.liens && (
                    <Textarea
                      placeholder="Please provide lien holder information..."
                      value={formData.disclosures.lien_details}
                      onChange={(e) => setFormData({
                        ...formData,
                        disclosures: {...formData.disclosures, lien_details: e.target.value}
                      })}
                      className="mt-2"
                    />
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Photo Upload Section */}
          <div>
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Camera className="w-5 h-5 text-amber-500" />
              Professional Vehicle Photography (Required)
            </h3>
            
            <div className="bg-amber-50 p-4 rounded-xl mb-4 border border-amber-200">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-amber-900">Upload Progress</span>
                <span className="text-sm text-amber-700">{totalPhotos} / {requiredPhotos} photos</span>
              </div>
              <div className="w-full bg-amber-200 rounded-full h-2">
                <div 
                  className="bg-amber-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${Math.min(photoProgress, 100)}%` }}
                />
              </div>
            </div>

            <div className="space-y-6">
              {Object.entries(PHOTO_REQUIREMENTS).map(([category, req]) => {
                const photos = formData.photos[category] || [];
                const isComplete = photos.length >= req.min;
                
                return (
                  <div key={category} className="border rounded-xl p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <h4 className="font-semibold">{req.label}</h4>
                        {isComplete ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                        ) : (
                          <Badge variant="secondary">{req.min - photos.length} needed</Badge>
                        )}
                      </div>
                      <span className="text-sm text-slate-600">{photos.length} / {req.min}</span>
                    </div>
                    <p className="text-sm text-slate-500 mb-3">{req.description}</p>
                    
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={(e) => handleFileUpload(e, category)}
                      className="hidden"
                      id={`photo-upload-${category}`}
                    />
                    <label
                      htmlFor={`photo-upload-${category}`}
                      className="flex items-center justify-center gap-2 p-3 border-2 border-dashed border-slate-300 rounded-lg hover:border-amber-500 cursor-pointer transition-colors"
                    >
                      <Upload className="w-4 h-4" />
                      <span className="text-sm">{uploading ? 'Uploading...' : 'Upload Photos'}</span>
                    </label>
                    
                    {photos.length > 0 && (
                      <div className="grid grid-cols-4 gap-3 mt-3">
                        {photos.map((photo, index) => (
                          <div key={index} className="relative group">
                            <img src={photo} alt="" className="w-full h-24 object-cover rounded-lg" />
                            <button
                              type="button"
                              onClick={() => removePhoto(category, index)}
                              className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex gap-3 pt-4 border-t">
            <Button type="button" variant="outline" onClick={onCancel} className="flex-1">
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={isLoading || totalPhotos < requiredPhotos}
              className="flex-1 bg-amber-500 hover:bg-amber-600"
            >
              {isLoading ? 'Saving...' : (vehicle ? 'Update Listing' : 'Create Premium Listing')}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}