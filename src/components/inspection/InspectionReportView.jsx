import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, XCircle, AlertCircle } from "lucide-react";
import { format } from "date-fns";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";

export default function InspectionReportView({ report }) {
  if (!report) {
    return (
      <Card className="border-none shadow-lg">
        <CardContent className="p-12 text-center">
          <AlertCircle className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <p className="text-slate-500">No inspection report available</p>
        </CardContent>
      </Card>
    );
  }

  const conditionColors = {
    excellent: "bg-emerald-100 text-emerald-800",
    very_good: "bg-green-100 text-green-800",
    good: "bg-blue-100 text-blue-800",
    fair: "bg-orange-100 text-orange-800",
    poor: "bg-red-100 text-red-800"
  };

  const ConditionBadge = ({ condition }) => (
    <Badge className={conditionColors[condition] || "bg-slate-100 text-slate-800"}>
      {condition?.replace('_', ' ').toUpperCase()}
    </Badge>
  );

  const CheckItem = ({ label, value, isGood = true }) => (
    <div className="flex items-center justify-between py-2 border-b border-slate-100">
      <span className="text-sm text-slate-600">{label}</span>
      <div className="flex items-center gap-2">
        {value ? (
          <>
            {isGood ? (
              <CheckCircle className="w-4 h-4 text-emerald-500" />
            ) : (
              <XCircle className="w-4 h-4 text-red-500" />
            )}
            <span className="text-sm font-medium">{typeof value === 'boolean' ? (value ? 'Yes' : 'No') : value}</span>
          </>
        ) : (
          <span className="text-sm text-slate-400">Not specified</span>
        )}
      </div>
    </div>
  );

  const PhotoGallery = ({ photos, sectionName }) => {
    if (!photos || photos.length === 0) return null;

    return (
      <div className="mt-4">
        <h4 className="text-sm font-semibold text-slate-700 mb-3">{sectionName} Photos</h4>
        <div className="grid grid-cols-3 gap-3">
          {photos.map((photo, index) => (
            <a key={index} href={photo} target="_blank" rel="noopener noreferrer">
              <img
                src={photo}
                alt={`${sectionName} ${index + 1}`}
                className="w-full h-24 object-cover rounded-lg hover:opacity-80 transition-opacity cursor-pointer"
              />
            </a>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Report Header */}
      <Card className="border-none shadow-lg">
        <CardHeader>
          <div className="flex items-start justify-between">
            <div>
              <CardTitle className="text-2xl mb-2">Vehicle Inspection Report</CardTitle>
              <p className="text-slate-500">Report #{report.report_number}</p>
            </div>
            <div className="text-right">
              <ConditionBadge condition={report.overall_condition} />
              {report.verified && (
                <Badge className="bg-blue-100 text-blue-800 mt-2">
                  <CheckCircle className="w-3 h-3 mr-1" />
                  Verified
                </Badge>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-6">
            <div>
              <p className="text-sm text-slate-500">Inspector</p>
              <p className="font-medium text-slate-900">{report.inspector_name || report.created_by}</p>
              <Badge variant="outline" className="mt-1 capitalize">{report.inspector_type}</Badge>
            </div>
            <div>
              <p className="text-sm text-slate-500">Inspection Date</p>
              <p className="font-medium text-slate-900">
                {format(new Date(report.inspection_date), 'MMMM d, yyyy')}
              </p>
            </div>
            <div>
              <p className="text-sm text-slate-500">Location</p>
              <p className="font-medium text-slate-900">{report.inspection_location || 'Not specified'}</p>
            </div>
          </div>

          {report.overall_notes && (
            <div className="mt-6 p-4 bg-slate-50 rounded-lg">
              <p className="text-sm font-semibold text-slate-700 mb-2">Overall Notes</p>
              <p className="text-sm text-slate-600">{report.overall_notes}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Detailed Inspection */}
      <Tabs defaultValue="exterior">
        <TabsList className="grid grid-cols-5 w-full">
          <TabsTrigger value="exterior">Exterior</TabsTrigger>
          <TabsTrigger value="interior">Interior</TabsTrigger>
          <TabsTrigger value="engine">Engine</TabsTrigger>
          <TabsTrigger value="tires">Tires</TabsTrigger>
          <TabsTrigger value="test_drive">Test Drive</TabsTrigger>
        </TabsList>

        {/* Exterior */}
        <TabsContent value="exterior">
          <Card className="border-none shadow-lg">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Exterior Inspection</CardTitle>
                <ConditionBadge condition={report.exterior?.condition} />
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <CheckItem label="Paint Condition" value={report.exterior?.paint_condition} />
              <CheckItem label="Glass Condition" value={report.exterior?.glass_condition} />
              <CheckItem label="Body Damage" value={report.exterior?.body_damage} isGood={false} />
              {report.exterior?.body_damage && (
                <div className="pl-4 text-sm text-slate-600">
                  {report.exterior.body_damage_details}
                </div>
              )}
              <CheckItem label="Rust/Corrosion" value={report.exterior?.rust_corrosion} isGood={false} />
              <CheckItem label="Lights Functional" value={report.exterior?.lights_functional} />

              {report.exterior?.notes && (
                <div className="mt-4 p-4 bg-slate-50 rounded-lg">
                  <p className="text-sm text-slate-600">{report.exterior.notes}</p>
                </div>
              )}

              <PhotoGallery photos={report.exterior?.photos} sectionName="Exterior" />
            </CardContent>
          </Card>
        </TabsContent>

        {/* Interior */}
        <TabsContent value="interior">
          <Card className="border-none shadow-lg">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Interior Inspection</CardTitle>
                <ConditionBadge condition={report.interior?.condition} />
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <CheckItem label="Seats Condition" value={report.interior?.seats_condition} />
              <CheckItem label="Carpet Condition" value={report.interior?.carpet_condition} />
              <CheckItem label="Dashboard Condition" value={report.interior?.dashboard_condition} />
              <CheckItem label="Electronics Working" value={report.interior?.electronics_working} />
              <CheckItem label="A/C & Heat Working" value={report.interior?.ac_heat_working} />
              <CheckItem label="Unusual Odors" value={report.interior?.odors} isGood={false} />

              {report.interior?.notes && (
                <div className="mt-4 p-4 bg-slate-50 rounded-lg">
                  <p className="text-sm text-slate-600">{report.interior.notes}</p>
                </div>
              )}

              <PhotoGallery photos={report.interior?.photos} sectionName="Interior" />
            </CardContent>
          </Card>
        </TabsContent>

        {/* Engine/Mechanical */}
        <TabsContent value="engine">
          <Card className="border-none shadow-lg">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Engine & Mechanical</CardTitle>
                <ConditionBadge condition={report.engine_mechanical?.condition} />
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <CheckItem label="Engine Starts Easily" value={report.engine_mechanical?.engine_starts_easily} />
              <CheckItem label="Unusual Engine Noise" value={report.engine_mechanical?.engine_noise} isGood={false} />
              <CheckItem label="Fluid Leaks" value={report.engine_mechanical?.fluid_leaks} isGood={false} />
              <CheckItem label="Oil Condition" value={report.engine_mechanical?.oil_condition} />
              <CheckItem label="Transmission Smooth" value={report.engine_mechanical?.transmission_smooth} />
              <CheckItem label="Brakes Condition" value={report.engine_mechanical?.brakes_condition} />
              <CheckItem label="Suspension Condition" value={report.engine_mechanical?.suspension_condition} />
              <CheckItem label="Exhaust Condition" value={report.engine_mechanical?.exhaust_condition} />
              <CheckItem label="Check Engine Light" value={report.engine_mechanical?.check_engine_light} isGood={false} />

              {report.engine_mechanical?.notes && (
                <div className="mt-4 p-4 bg-slate-50 rounded-lg">
                  <p className="text-sm text-slate-600">{report.engine_mechanical.notes}</p>
                </div>
              )}

              <PhotoGallery photos={report.engine_mechanical?.photos} sectionName="Engine" />
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tires */}
        <TabsContent value="tires">
          <Card className="border-none shadow-lg">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Tires & Wheels</CardTitle>
                <ConditionBadge condition={report.tires_wheels?.condition} />
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {report.tires_wheels?.tire_brand_model && (
                <div className="p-3 bg-slate-50 rounded-lg">
                  <p className="text-sm text-slate-600">
                    <span className="font-semibold">Tire Brand/Model:</span> {report.tires_wheels.tire_brand_model}
                  </p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 border rounded-lg">
                  <p className="text-xs text-slate-500 mb-1">Front Left</p>
                  <p className="font-medium">{report.tires_wheels?.front_left_tread || 'N/A'}</p>
                </div>
                <div className="p-3 border rounded-lg">
                  <p className="text-xs text-slate-500 mb-1">Front Right</p>
                  <p className="font-medium">{report.tires_wheels?.front_right_tread || 'N/A'}</p>
                </div>
                <div className="p-3 border rounded-lg">
                  <p className="text-xs text-slate-500 mb-1">Rear Left</p>
                  <p className="font-medium">{report.tires_wheels?.rear_left_tread || 'N/A'}</p>
                </div>
                <div className="p-3 border rounded-lg">
                  <p className="text-xs text-slate-500 mb-1">Rear Right</p>
                  <p className="font-medium">{report.tires_wheels?.rear_right_tread || 'N/A'}</p>
                </div>
              </div>

              <CheckItem label="Uneven Wear" value={report.tires_wheels?.uneven_wear} isGood={false} />
              <CheckItem label="Wheel Damage" value={report.tires_wheels?.wheel_damage} isGood={false} />
              <CheckItem label="Spare Tire Present" value={report.tires_wheels?.spare_tire_present} />

              {report.tires_wheels?.notes && (
                <div className="mt-4 p-4 bg-slate-50 rounded-lg">
                  <p className="text-sm text-slate-600">{report.tires_wheels.notes}</p>
                </div>
              )}

              <PhotoGallery photos={report.tires_wheels?.photos} sectionName="Tires & Wheels" />
            </CardContent>
          </Card>
        </TabsContent>

        {/* Test Drive */}
        <TabsContent value="test_drive">
          <Card className="border-none shadow-lg">
            <CardHeader>
              <CardTitle>Test Drive Results</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {report.test_drive?.test_drive_conducted ? (
                <>
                  <CheckItem label="Acceleration" value={report.test_drive?.acceleration} />
                  <CheckItem label="Braking" value={report.test_drive?.braking} />
                  <CheckItem label="Steering" value={report.test_drive?.steering} />
                  <CheckItem label="Suspension Comfort" value={report.test_drive?.suspension_comfort} />
                  <CheckItem label="Transmission Shifts" value={report.test_drive?.transmission_shifts} />
                  <CheckItem label="Unusual Noises" value={report.test_drive?.unusual_noises} isGood={false} />
                  <CheckItem label="Vibrations" value={report.test_drive?.vibrations} isGood={false} />

                  {report.test_drive?.notes && (
                    <div className="mt-4 p-4 bg-slate-50 rounded-lg">
                      <p className="text-sm text-slate-600">{report.test_drive.notes}</p>
                    </div>
                  )}
                </>
              ) : (
                <div className="text-center py-8 text-slate-500">
                  <p>Test drive was not conducted</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Recommendations */}
      {report.recommendations && report.recommendations.length > 0 && (
        <Card className="border-none shadow-lg">
          <CardHeader>
            <CardTitle>Recommendations & Needed Repairs</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {report.recommendations.map((rec, index) => (
                <div key={index} className="p-4 border rounded-lg">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">{rec.category}</Badge>
                      <Badge className={
                        rec.priority === 'immediate' ? 'bg-red-500' :
                        rec.priority === 'soon' ? 'bg-orange-500' :
                        rec.priority === 'eventually' ? 'bg-blue-500' :
                        'bg-slate-500'
                      }>
                        {rec.priority}
                      </Badge>
                    </div>
                    {rec.estimated_cost && (
                      <span className="text-sm font-semibold text-slate-700">{rec.estimated_cost}</span>
                    )}
                  </div>
                  <p className="text-sm text-slate-700">{rec.issue}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Additional Checks */}
      {report.additional_checks && (
        <Card className="border-none shadow-lg">
          <CardHeader>
            <CardTitle>Additional Checks</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-4">
              <CheckItem label="Battery Condition" value={report.additional_checks.battery_condition} />
              <CheckItem label="Coolant Level" value={report.additional_checks.coolant_level} />
              <CheckItem label="Power Steering Fluid" value={report.additional_checks.power_steering_fluid} />
              <CheckItem label="Brake Fluid" value={report.additional_checks.brake_fluid} />
              <CheckItem label="Windshield Washer Fluid" value={report.additional_checks.windshield_washer_fluid} />
              <CheckItem label="Air Filter" value={report.additional_checks.air_filter_condition} />
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}