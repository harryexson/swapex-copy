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
import { Upload, X, AlertCircle, CheckCircle2, Camera } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const PHOTO_REQUIREMENTS = {
  exterior_front: { min: 2, label: "Exterior - Front View", description: "Full front view from different angles" },
  exterior_rear: { min: 2, label: "Exterior - Rear View", description: "Full rear view from different angles" },
  exterior_sides: { min: 2, label: "Exterior - Side Views", description: "Both driver and passenger sides" },
  interior_front: { min: 2, label: "Interior - Front Seats", description: "Driver and passenger seats, dashboard" },
  interior_rear: { min: 1, label: "Interior - Rear Seats", description: "Back seat and cargo area" },
  dashboard: { min: 1, label: "Dashboard & Odometer", description: "Clear view of mileage and controls" },
  tires: { min: 4, label: "All Four Tires", description: "Each tire showing tread condition" },
  engine: { min: 1, label: "Engine Bay", description: "Clear view of engine" },
  damage_disclosure: { min: 0, label: "Damage/Wear Disclosure", description: "Any scratches, dents, or wear" }
};

export default function VehicleForm({ vehicle, onSave, onCancel, isLoading, isEdit = false }) {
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
    condition: 'good',
    description: '',
    estimated_value: 0,
    photos: {
      exterior_front: [],
      exterior_rear: [],
      exterior_sides: [],
      interior_front: [],
      interior_rear: [],
      dashboard: [],
      tires: [],
      engine: [],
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
      lien_details: ''
    },
    status: 'draft',
    location: { city: '', state: '', zip: '' },
  });

  const [uploading, setUploading] = useState(false);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [currentCategory, setCurrentCategory] = useState('exterior_front');
  const [validationErrors, setValidationErrors] = useState([]);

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

    if (!formData.estimated_value || formData.estimated_value <= 0) {
      setValidationErrors(['Please provide an estimated value for your vehicle']);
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
      <CardHeader>
        <CardTitle className="text-2xl flex items-center justify-between">
          <span>{vehicle ? 'Edit Vehicle' : 'List New Vehicle'}</span>
          <Badge variant={totalPhotos >= requiredPhotos ? "default" : "secondary"} className="text-sm">
            {totalPhotos} / {requiredPhotos} photos
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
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
            <strong>Honesty Policy:</strong> Please provide accurate information and complete photos. Misleading information may result in account suspension and violates our terms of service. Take clear photos showing your vehicle's true condition.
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
            <h3 className="text-lg font-semibold mb-4">Basic Information</h3>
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
                <Label>Estimated Value (USD) *</Label>
                <Input
                  type="number"
                  value={formData.estimated_value}
                  onChange={(e) => setFormData({...formData, estimated_value: parseFloat(e.target.value)})}
                  required
                  min="0"
                  step="100"
                  placeholder="15000"
                  className="mt-1"
                />
                <p className="text-xs text-slate-500 mt-1">Your honest estimate of the vehicle's current market value</p>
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
            <h3 className="text-lg font-semibold mb-4">Vehicle Details</h3>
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
                    <SelectItem value="van">Van</SelectItem>
                    <SelectItem value="coupe">Coupe</SelectItem>
                    <SelectItem value="minivan">Minivan</SelectItem>
                    <SelectItem value="wagon">Wagon</SelectItem>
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
                    <SelectItem value="plug-in-hybrid">Plug-in Hybrid</SelectItem>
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
                    <SelectItem value="fair">Fair</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Location */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Location</h3>
            <div className="grid md:grid-cols-3 gap-4">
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
          </div>

          {/* Description */}
          <div>
            <Label>Description</Label>
            <Textarea
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
              rows={4}
              placeholder="Tell potential swap partners about your vehicle and why you're looking to swap..."
              className="mt-1"
            />
          </div>

          {/* Required Disclosures */}
          <div>
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-amber-500" />
              Required Disclosures
            </h3>
            <div className="space-y-4 bg-slate-50 p-6 rounded-xl">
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
              Vehicle Photos (Required)
            </h3>
            
            <div className="bg-slate-50 p-4 rounded-xl mb-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Upload Progress</span>
                <span className="text-sm text-slate-600">{totalPhotos} / {requiredPhotos} photos</span>
              </div>
              <div className="w-full bg-slate-200 rounded-full h-2">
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
              {isLoading ? 'Saving...' : (vehicle ? 'Update Vehicle' : 'List Vehicle')}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}