import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { X, CheckCircle, Camera } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

export default function InspectionReportForm({ vehicle, vehiclePlatform, onComplete, onCancel }) {
  const [currentTab, setCurrentTab] = useState("overview");
  const [uploading, setUploading] = useState(false);
  const [formData, setFormData] = useState({
    vehicle_id: vehicle.id,
    vehicle_platform: vehiclePlatform,
    inspector_type: 'owner',
    inspection_date: new Date().toISOString().split('T')[0],
    inspection_location: '',
    overall_condition: 'good',
    overall_notes: '',
    exterior: {
      condition: 'good',
      paint_condition: 'good',
      body_damage: false,
      body_damage_details: '',
      rust_corrosion: false,
      rust_details: '',
      glass_condition: 'excellent',
      lights_functional: true,
      lights_issues: '',
      photos: [],
      notes: ''
    },
    interior: {
      condition: 'good',
      seats_condition: 'good',
      carpet_condition: 'good',
      dashboard_condition: 'good',
      electronics_working: true,
      electronics_issues: '',
      ac_heat_working: true,
      ac_heat_issues: '',
      odors: false,
      odor_details: '',
      photos: [],
      notes: ''
    },
    engine_mechanical: {
      condition: 'good',
      engine_starts_easily: true,
      engine_noise: false,
      engine_noise_details: '',
      fluid_leaks: false,
      leak_details: '',
      oil_condition: 'clean',
      transmission_smooth: true,
      transmission_issues: '',
      brakes_condition: 'good',
      suspension_condition: 'good',
      exhaust_condition: 'good',
      check_engine_light: false,
      warning_lights: '',
      photos: [],
      notes: ''
    },
    tires_wheels: {
      condition: 'good',
      front_left_tread: '',
      front_right_tread: '',
      rear_left_tread: '',
      rear_right_tread: '',
      tire_brand_model: '',
      uneven_wear: false,
      wear_details: '',
      wheel_damage: false,
      wheel_damage_details: '',
      spare_tire_present: true,
      spare_tire_condition: '',
      photos: [],
      notes: ''
    },
    test_drive: {
      test_drive_conducted: true,
      acceleration: 'good',
      braking: 'good',
      steering: 'good',
      suspension_comfort: 'good',
      transmission_shifts: 'smooth',
      unusual_noises: false,
      noise_details: '',
      vibrations: false,
      vibration_details: '',
      notes: ''
    },
    additional_checks: {
      battery_condition: 'good',
      coolant_level: 'full',
      power_steering_fluid: 'full',
      brake_fluid: 'full',
      windshield_washer_fluid: 'full',
      air_filter_condition: 'clean',
      cabin_filter_condition: 'clean',
      notes: ''
    },
    recommendations: [],
    status: 'completed'
  });

  const [newRecommendation, setNewRecommendation] = useState({
    category: '',
    issue: '',
    priority: 'eventually',
    estimated_cost: ''
  });

  const updateSection = (section, field, value) => {
    setFormData(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
      }
    }));
  };

  const handlePhotoUpload = async (section, files) => {
    setUploading(true);
    try {
      const uploadPromises = Array.from(files).map(file => 
        base44.integrations.Core.UploadFile({ file })
      );
      const results = await Promise.all(uploadPromises);
      const urls = results.map(r => r.file_url);
      
      updateSection(section, 'photos', [...formData[section].photos, ...urls]);
    } catch (error) {
      console.error('Upload error:', error);
    } finally {
      setUploading(false);
    }
  };

  const removePhoto = (section, index) => {
    const updatedPhotos = formData[section].photos.filter((_, i) => i !== index);
    updateSection(section, 'photos', updatedPhotos);
  };

  const addRecommendation = () => {
    if (!newRecommendation.category || !newRecommendation.issue) return;
    
    setFormData(prev => ({
      ...prev,
      recommendations: [...prev.recommendations, { ...newRecommendation }]
    }));
    
    setNewRecommendation({
      category: '',
      issue: '',
      priority: 'eventually',
      estimated_cost: ''
    });
  };

  const removeRecommendation = (index) => {
    setFormData(prev => ({
      ...prev,
      recommendations: prev.recommendations.filter((_, i) => i !== index)
    }));
  };

  const calculateProgress = () => {
    const sections = ['exterior', 'interior', 'engine_mechanical', 'tires_wheels'];
    let completed = 0;
    
    sections.forEach(section => {
      if (formData[section].photos.length > 0) completed++;
    });
    
    return (completed / sections.length) * 100;
  };

  const handleSubmit = async () => {
    try {
      // Generate report number
      const reportNumber = `INS-${Date.now()}`;
      
      await onComplete({
        ...formData,
        report_number: reportNumber
      });
    } catch (error) {
      console.error('Error submitting inspection:', error);
    }
  };

  const PhotoUploadSection = ({ section, sectionName }) => (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <Label className="text-sm font-semibold">{sectionName} Photos</Label>
        <Badge variant="secondary">
          {formData[section].photos.length} photo{formData[section].photos.length !== 1 ? 's' : ''}
        </Badge>
      </div>
      
      <input
        type="file"
        multiple
        accept="image/*"
        onChange={(e) => handlePhotoUpload(section, e.target.files)}
        className="hidden"
        id={`photo-upload-${section}`}
      />
      
      <label
        htmlFor={`photo-upload-${section}`}
        className="flex items-center justify-center gap-2 p-4 border-2 border-dashed border-slate-300 rounded-lg hover:border-[#26C090] cursor-pointer transition-colors"
      >
        <Camera className="w-5 h-5 text-slate-400" />
        <span className="text-sm text-slate-600">
          {uploading ? 'Uploading...' : 'Add Photos'}
        </span>
      </label>
      
      {formData[section].photos.length > 0 && (
        <div className="grid grid-cols-3 gap-3">
          {formData[section].photos.map((photo, index) => (
            <div key={index} className="relative group">
              <img src={photo} alt="" className="w-full h-24 object-cover rounded-lg" />
              <button
                type="button"
                onClick={() => removePhoto(section, index)}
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

  return (
    <div className="space-y-6">
      <Card className="border-none shadow-lg">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Vehicle Inspection Report</CardTitle>
              <p className="text-sm text-slate-500 mt-1">
                {vehicle.year} {vehicle.make} {vehicle.model}
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-slate-600 mb-1">Progress</p>
              <Progress value={calculateProgress()} className="w-32" />
            </div>
          </div>
        </CardHeader>
      </Card>

      <Tabs value={currentTab} onValueChange={setCurrentTab}>
        <TabsList className="grid grid-cols-7 w-full">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="exterior">Exterior</TabsTrigger>
          <TabsTrigger value="interior">Interior</TabsTrigger>
          <TabsTrigger value="engine">Engine</TabsTrigger>
          <TabsTrigger value="tires">Tires</TabsTrigger>
          <TabsTrigger value="test_drive">Test Drive</TabsTrigger>
          <TabsTrigger value="summary">Summary</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview">
          <Card className="border-none shadow-lg">
            <CardContent className="pt-6 space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <Label>Inspection Date *</Label>
                  <Input
                    type="date"
                    value={formData.inspection_date}
                    onChange={(e) => setFormData({...formData, inspection_date: e.target.value})}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label>Inspector Type</Label>
                  <Select
                    value={formData.inspector_type}
                    onValueChange={(value) => setFormData({...formData, inspector_type: value})}
                  >
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="owner">Owner</SelectItem>
                      <SelectItem value="professional">Professional Inspector</SelectItem>
                      <SelectItem value="buyer">Potential Buyer</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label>Inspection Location</Label>
                <Input
                  placeholder="City, State or specific address"
                  value={formData.inspection_location}
                  onChange={(e) => setFormData({...formData, inspection_location: e.target.value})}
                  className="mt-1"
                />
              </div>

              <div>
                <Label>Overall Condition Rating *</Label>
                <Select
                  value={formData.overall_condition}
                  onValueChange={(value) => setFormData({...formData, overall_condition: value})}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="excellent">Excellent - Like New</SelectItem>
                    <SelectItem value="very_good">Very Good - Minor Wear</SelectItem>
                    <SelectItem value="good">Good - Normal Wear</SelectItem>
                    <SelectItem value="fair">Fair - Noticeable Issues</SelectItem>
                    <SelectItem value="poor">Poor - Significant Issues</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Overall Notes</Label>
                <Textarea
                  placeholder="General observations about the vehicle..."
                  value={formData.overall_notes}
                  onChange={(e) => setFormData({...formData, overall_notes: e.target.value})}
                  rows={4}
                  className="mt-1"
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Exterior Tab */}
        <TabsContent value="exterior">
          <Card className="border-none shadow-lg">
            <CardContent className="pt-6 space-y-6">
              <div>
                <Label>Exterior Condition</Label>
                <Select
                  value={formData.exterior.condition}
                  onValueChange={(value) => updateSection('exterior', 'condition', value)}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="excellent">Excellent</SelectItem>
                    <SelectItem value="very_good">Very Good</SelectItem>
                    <SelectItem value="good">Good</SelectItem>
                    <SelectItem value="fair">Fair</SelectItem>
                    <SelectItem value="poor">Poor</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <Label>Paint Condition</Label>
                  <Select
                    value={formData.exterior.paint_condition}
                    onValueChange={(value) => updateSection('exterior', 'paint_condition', value)}
                  >
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="excellent">Excellent</SelectItem>
                      <SelectItem value="good">Good</SelectItem>
                      <SelectItem value="fair">Fair - Fading/Chips</SelectItem>
                      <SelectItem value="poor">Poor - Needs Work</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Glass Condition</Label>
                  <Select
                    value={formData.exterior.glass_condition}
                    onValueChange={(value) => updateSection('exterior', 'glass_condition', value)}
                  >
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="excellent">Excellent - No Issues</SelectItem>
                      <SelectItem value="good">Good</SelectItem>
                      <SelectItem value="chips">Minor Chips</SelectItem>
                      <SelectItem value="cracks">Has Cracks</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <Checkbox
                    checked={formData.exterior.body_damage}
                    onCheckedChange={(checked) => updateSection('exterior', 'body_damage', checked)}
                  />
                  <span className="text-sm">Body Damage Present (dents, scratches)</span>
                </label>
                
                {formData.exterior.body_damage && (
                  <Textarea
                    placeholder="Describe the body damage..."
                    value={formData.exterior.body_damage_details}
                    onChange={(e) => updateSection('exterior', 'body_damage_details', e.target.value)}
                    rows={2}
                  />
                )}

                <label className="flex items-center gap-2 cursor-pointer">
                  <Checkbox
                    checked={formData.exterior.rust_corrosion}
                    onCheckedChange={(checked) => updateSection('exterior', 'rust_corrosion', checked)}
                  />
                  <span className="text-sm">Rust or Corrosion</span>
                </label>
                
                {formData.exterior.rust_corrosion && (
                  <Textarea
                    placeholder="Describe the rust/corrosion..."
                    value={formData.exterior.rust_details}
                    onChange={(e) => updateSection('exterior', 'rust_details', e.target.value)}
                    rows={2}
                  />
                )}

                <label className="flex items-center gap-2 cursor-pointer">
                  <Checkbox
                    checked={formData.exterior.lights_functional}
                    onCheckedChange={(checked) => updateSection('exterior', 'lights_functional', checked)}
                  />
                  <span className="text-sm">All Lights Functional</span>
                </label>
                
                {!formData.exterior.lights_functional && (
                  <Input
                    placeholder="Which lights have issues?"
                    value={formData.exterior.lights_issues}
                    onChange={(e) => updateSection('exterior', 'lights_issues', e.target.value)}
                  />
                )}
              </div>

              <PhotoUploadSection section="exterior" sectionName="Exterior" />

              <div>
                <Label>Additional Exterior Notes</Label>
                <Textarea
                  placeholder="Any other exterior observations..."
                  value={formData.exterior.notes}
                  onChange={(e) => updateSection('exterior', 'notes', e.target.value)}
                  rows={3}
                  className="mt-1"
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Interior Tab */}
        <TabsContent value="interior">
          <Card className="border-none shadow-lg">
            <CardContent className="pt-6 space-y-6">
              {/* ... keep similar structure to exterior ... */}
              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <Label>Interior Condition</Label>
                  <Select
                    value={formData.interior.condition}
                    onValueChange={(value) => updateSection('interior', 'condition', value)}
                  >
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="excellent">Excellent</SelectItem>
                      <SelectItem value="very_good">Very Good</SelectItem>
                      <SelectItem value="good">Good</SelectItem>
                      <SelectItem value="fair">Fair</SelectItem>
                      <SelectItem value="poor">Poor</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Seats Condition</Label>
                  <Select
                    value={formData.interior.seats_condition}
                    onValueChange={(value) => updateSection('interior', 'seats_condition', value)}
                  >
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="excellent">Excellent</SelectItem>
                      <SelectItem value="good">Good</SelectItem>
                      <SelectItem value="worn">Worn</SelectItem>
                      <SelectItem value="damaged">Damaged/Torn</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Dashboard Condition</Label>
                  <Select
                    value={formData.interior.dashboard_condition}
                    onValueChange={(value) => updateSection('interior', 'dashboard_condition', value)}
                  >
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="excellent">Excellent</SelectItem>
                      <SelectItem value="good">Good</SelectItem>
                      <SelectItem value="cracks">Has Cracks</SelectItem>
                      <SelectItem value="damaged">Damaged</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-3">
                <label className="flex items-center gap-2 cursor-pointer">
                  <Checkbox
                    checked={formData.interior.electronics_working}
                    onCheckedChange={(checked) => updateSection('interior', 'electronics_working', checked)}
                  />
                  <span className="text-sm">All Electronics Working (Radio, Navigation, etc.)</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <Checkbox
                    checked={formData.interior.ac_heat_working}
                    onCheckedChange={(checked) => updateSection('interior', 'ac_heat_working', checked)}
                  />
                  <span className="text-sm">A/C and Heat Working Properly</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <Checkbox
                    checked={formData.interior.odors}
                    onCheckedChange={(checked) => updateSection('interior', 'odors', checked)}
                  />
                  <span className="text-sm">Unusual Odors Present</span>
                </label>
              </div>

              <PhotoUploadSection section="interior" sectionName="Interior" />

              <div>
                <Label>Interior Notes</Label>
                <Textarea
                  placeholder="Additional interior observations..."
                  value={formData.interior.notes}
                  onChange={(e) => updateSection('interior', 'notes', e.target.value)}
                  rows={3}
                  className="mt-1"
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Engine/Mechanical Tab */}
        <TabsContent value="engine">
          <Card className="border-none shadow-lg">
            <CardContent className="pt-6 space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <Label>Engine/Mechanical Condition</Label>
                  <Select
                    value={formData.engine_mechanical.condition}
                    onValueChange={(value) => updateSection('engine_mechanical', 'condition', value)}
                  >
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="excellent">Excellent</SelectItem>
                      <SelectItem value="very_good">Very Good</SelectItem>
                      <SelectItem value="good">Good</SelectItem>
                      <SelectItem value="fair">Fair</SelectItem>
                      <SelectItem value="poor">Poor</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Oil Condition</Label>
                  <Select
                    value={formData.engine_mechanical.oil_condition}
                    onValueChange={(value) => updateSection('engine_mechanical', 'oil_condition', value)}
                  >
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="clean">Clean</SelectItem>
                      <SelectItem value="dirty">Dirty</SelectItem>
                      <SelectItem value="low">Low Level</SelectItem>
                      <SelectItem value="very_dirty">Very Dirty</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <Label>Brakes Condition</Label>
                  <Select
                    value={formData.engine_mechanical.brakes_condition}
                    onValueChange={(value) => updateSection('engine_mechanical', 'brakes_condition', value)}
                  >
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="excellent">Excellent</SelectItem>
                      <SelectItem value="good">Good</SelectItem>
                      <SelectItem value="fair">Fair</SelectItem>
                      <SelectItem value="needs_replacement">Needs Replacement</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Suspension Condition</Label>
                  <Select
                    value={formData.engine_mechanical.suspension_condition}
                    onValueChange={(value) => updateSection('engine_mechanical', 'suspension_condition', value)}
                  >
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="excellent">Excellent</SelectItem>
                      <SelectItem value="good">Good</SelectItem>
                      <SelectItem value="fair">Fair</SelectItem>
                      <SelectItem value="poor">Poor</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-3">
                <label className="flex items-center gap-2 cursor-pointer">
                  <Checkbox
                    checked={formData.engine_mechanical.engine_starts_easily}
                    onCheckedChange={(checked) => updateSection('engine_mechanical', 'engine_starts_easily', checked)}
                  />
                  <span className="text-sm">Engine Starts Easily</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <Checkbox
                    checked={formData.engine_mechanical.engine_noise}
                    onCheckedChange={(checked) => updateSection('engine_mechanical', 'engine_noise', checked)}
                  />
                  <span className="text-sm">Unusual Engine Noises</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <Checkbox
                    checked={formData.engine_mechanical.fluid_leaks}
                    onCheckedChange={(checked) => updateSection('engine_mechanical', 'fluid_leaks', checked)}
                  />
                  <span className="text-sm">Fluid Leaks Present</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <Checkbox
                    checked={formData.engine_mechanical.check_engine_light}
                    onCheckedChange={(checked) => updateSection('engine_mechanical', 'check_engine_light', checked)}
                  />
                  <span className="text-sm">Check Engine Light On</span>
                </label>
              </div>

              <PhotoUploadSection section="engine_mechanical" sectionName="Engine/Mechanical" />

              <div>
                <Label>Mechanical Notes</Label>
                <Textarea
                  placeholder="Additional mechanical observations..."
                  value={formData.engine_mechanical.notes}
                  onChange={(e) => updateSection('engine_mechanical', 'notes', e.target.value)}
                  rows={3}
                  className="mt-1"
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tires Tab */}
        <TabsContent value="tires">
          <Card className="border-none shadow-lg">
            <CardContent className="pt-6 space-y-6">
              <div>
                <Label>Overall Tire Condition</Label>
                <Select
                  value={formData.tires_wheels.condition}
                  onValueChange={(value) => updateSection('tires_wheels', 'condition', value)}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="excellent">Excellent</SelectItem>
                    <SelectItem value="very_good">Very Good</SelectItem>
                    <SelectItem value="good">Good</SelectItem>
                    <SelectItem value="fair">Fair</SelectItem>
                    <SelectItem value="poor">Poor - Needs Replacement</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Tire Brand & Model</Label>
                <Input
                  placeholder="e.g., Michelin Pilot Sport"
                  value={formData.tires_wheels.tire_brand_model}
                  onChange={(e) => updateSection('tires_wheels', 'tire_brand_model', e.target.value)}
                  className="mt-1"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Front Left Tread Depth</Label>
                  <Input
                    placeholder="e.g., 6/32 or 5mm"
                    value={formData.tires_wheels.front_left_tread}
                    onChange={(e) => updateSection('tires_wheels', 'front_left_tread', e.target.value)}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label>Front Right Tread Depth</Label>
                  <Input
                    placeholder="e.g., 6/32 or 5mm"
                    value={formData.tires_wheels.front_right_tread}
                    onChange={(e) => updateSection('tires_wheels', 'front_right_tread', e.target.value)}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label>Rear Left Tread Depth</Label>
                  <Input
                    placeholder="e.g., 6/32 or 5mm"
                    value={formData.tires_wheels.rear_left_tread}
                    onChange={(e) => updateSection('tires_wheels', 'rear_left_tread', e.target.value)}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label>Rear Right Tread Depth</Label>
                  <Input
                    placeholder="e.g., 6/32 or 5mm"
                    value={formData.tires_wheels.rear_right_tread}
                    onChange={(e) => updateSection('tires_wheels', 'rear_right_tread', e.target.value)}
                    className="mt-1"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <label className="flex items-center gap-2 cursor-pointer">
                  <Checkbox
                    checked={formData.tires_wheels.uneven_wear}
                    onCheckedChange={(checked) => updateSection('tires_wheels', 'uneven_wear', checked)}
                  />
                  <span className="text-sm">Uneven Tire Wear</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <Checkbox
                    checked={formData.tires_wheels.wheel_damage}
                    onCheckedChange={(checked) => updateSection('tires_wheels', 'wheel_damage', checked)}
                  />
                  <span className="text-sm">Wheel Damage (curb rash, bends)</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <Checkbox
                    checked={formData.tires_wheels.spare_tire_present}
                    onCheckedChange={(checked) => updateSection('tires_wheels', 'spare_tire_present', checked)}
                  />
                  <span className="text-sm">Spare Tire Present</span>
                </label>
              </div>

              <PhotoUploadSection section="tires_wheels" sectionName="Tires & Wheels" />

              <div>
                <Label>Tire Notes</Label>
                <Textarea
                  placeholder="Additional tire/wheel observations..."
                  value={formData.tires_wheels.notes}
                  onChange={(e) => updateSection('tires_wheels', 'notes', e.target.value)}
                  rows={3}
                  className="mt-1"
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Test Drive Tab */}
        <TabsContent value="test_drive">
          <Card className="border-none shadow-lg">
            <CardContent className="pt-6 space-y-6">
              <label className="flex items-center gap-2 cursor-pointer">
                <Checkbox
                  checked={formData.test_drive.test_drive_conducted}
                  onCheckedChange={(checked) => updateSection('test_drive', 'test_drive_conducted', checked)}
                />
                <span className="text-sm font-semibold">Test Drive Conducted</span>
              </label>

              {formData.test_drive.test_drive_conducted && (
                <>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <Label>Acceleration</Label>
                      <Select
                        value={formData.test_drive.acceleration}
                        onValueChange={(value) => updateSection('test_drive', 'acceleration', value)}
                      >
                        <SelectTrigger className="mt-1">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="excellent">Excellent - Smooth & Responsive</SelectItem>
                          <SelectItem value="good">Good</SelectItem>
                          <SelectItem value="hesitation">Some Hesitation</SelectItem>
                          <SelectItem value="poor">Poor - Sluggish</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label>Braking</Label>
                      <Select
                        value={formData.test_drive.braking}
                        onValueChange={(value) => updateSection('test_drive', 'braking', value)}
                      >
                        <SelectTrigger className="mt-1">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="excellent">Excellent - Firm & Responsive</SelectItem>
                          <SelectItem value="good">Good</SelectItem>
                          <SelectItem value="soft">Soft Pedal</SelectItem>
                          <SelectItem value="pulls">Pulls to One Side</SelectItem>
                          <SelectItem value="grinding">Grinding Noise</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label>Steering</Label>
                      <Select
                        value={formData.test_drive.steering}
                        onValueChange={(value) => updateSection('test_drive', 'steering', value)}
                      >
                        <SelectTrigger className="mt-1">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="precise">Precise & Responsive</SelectItem>
                          <SelectItem value="good">Good</SelectItem>
                          <SelectItem value="loose">Loose/Vague</SelectItem>
                          <SelectItem value="pulling">Pulls to One Side</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label>Transmission Shifts</Label>
                      <Select
                        value={formData.test_drive.transmission_shifts}
                        onValueChange={(value) => updateSection('test_drive', 'transmission_shifts', value)}
                      >
                        <SelectTrigger className="mt-1">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="smooth">Smooth</SelectItem>
                          <SelectItem value="good">Good</SelectItem>
                          <SelectItem value="rough">Rough/Jerky</SelectItem>
                          <SelectItem value="delayed">Delayed Shifts</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <Checkbox
                        checked={formData.test_drive.unusual_noises}
                        onCheckedChange={(checked) => updateSection('test_drive', 'unusual_noises', checked)}
                      />
                      <span className="text-sm">Unusual Noises During Drive</span>
                    </label>

                    <label className="flex items-center gap-2 cursor-pointer">
                      <Checkbox
                        checked={formData.test_drive.vibrations}
                        onCheckedChange={(checked) => updateSection('test_drive', 'vibrations', checked)}
                      />
                      <span className="text-sm">Vibrations Noticed</span>
                    </label>
                  </div>

                  <div>
                    <Label>Test Drive Notes</Label>
                    <Textarea
                      placeholder="Observations during test drive..."
                      value={formData.test_drive.notes}
                      onChange={(e) => updateSection('test_drive', 'notes', e.target.value)}
                      rows={4}
                      className="mt-1"
                    />
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Summary Tab */}
        <TabsContent value="summary">
          <Card className="border-none shadow-lg">
            <CardContent className="pt-6 space-y-6">
              <Alert>
                <CheckCircle className="w-4 h-4" />
                <AlertDescription>
                  Review your inspection report before submitting. You can add recommendations for repairs or maintenance.
                </AlertDescription>
              </Alert>

              <div>
                <h3 className="text-lg font-semibold mb-4">Recommendations & Needed Repairs</h3>
                
                <div className="space-y-4 mb-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label>Category</Label>
                      <Input
                        placeholder="e.g., Brakes, Tires, Engine"
                        value={newRecommendation.category}
                        onChange={(e) => setNewRecommendation({...newRecommendation, category: e.target.value})}
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label>Priority</Label>
                      <Select
                        value={newRecommendation.priority}
                        onValueChange={(value) => setNewRecommendation({...newRecommendation, priority: value})}
                      >
                        <SelectTrigger className="mt-1">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="immediate">Immediate - Safety Issue</SelectItem>
                          <SelectItem value="soon">Soon - Within 1 Month</SelectItem>
                          <SelectItem value="eventually">Eventually - Normal Maintenance</SelectItem>
                          <SelectItem value="cosmetic">Cosmetic Only</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div>
                    <Label>Issue/Recommendation</Label>
                    <Textarea
                      placeholder="Describe the issue and recommended action..."
                      value={newRecommendation.issue}
                      onChange={(e) => setNewRecommendation({...newRecommendation, issue: e.target.value})}
                      rows={2}
                      className="mt-1"
                    />
                  </div>

                  <div>
                    <Label>Estimated Cost (Optional)</Label>
                    <Input
                      placeholder="e.g., $500-$800"
                      value={newRecommendation.estimated_cost}
                      onChange={(e) => setNewRecommendation({...newRecommendation, estimated_cost: e.target.value})}
                      className="mt-1"
                    />
                  </div>

                  <Button
                    type="button"
                    onClick={addRecommendation}
                    variant="outline"
                    className="w-full"
                  >
                    Add Recommendation
                  </Button>
                </div>

                {formData.recommendations.length > 0 && (
                  <div className="space-y-3">
                    {formData.recommendations.map((rec, index) => (
                      <div key={index} className="p-4 bg-slate-50 rounded-lg">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <Badge variant="outline">{rec.category}</Badge>
                              <Badge className={
                                rec.priority === 'immediate' ? 'bg-red-500' :
                                rec.priority === 'soon' ? 'bg-orange-500' :
                                rec.priority === 'eventually' ? 'bg-blue-500' :
                                'bg-slate-500'
                              }>
                                {rec.priority}
                              </Badge>
                              {rec.estimated_cost && (
                                <span className="text-sm text-slate-600">{rec.estimated_cost}</span>
                              )}
                            </div>
                            <p className="text-sm text-slate-700">{rec.issue}</p>
                          </div>
                          <button
                            onClick={() => removeRecommendation(index)}
                            className="text-red-500 hover:text-red-700"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex gap-3 pt-6 border-t">
                <Button variant="outline" onClick={onCancel} className="flex-1">
                  Cancel
                </Button>
                <Button onClick={handleSubmit} className="flex-1 bg-[#26C090] hover:bg-[#1FA87C]">
                  Submit Inspection Report
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}