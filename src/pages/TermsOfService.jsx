import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Shield, AlertTriangle, FileText, CheckCircle2 } from "lucide-react";
import { motion } from "framer-motion";
import { createPageUrl } from "@/utils";
import { SWAPEX_LOGO_URL, BRAND_NAME, BRAND_TAGLINE } from "../components/brand/Logo";

export default function TermsOfServicePage() {
  const [accepted, setAccepted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState(null);

  React.useEffect(() => {
    base44.auth.me().then(setUser).catch(() => setUser(null));
  }, []);

  const handleAccept = async () => {
    if (!accepted) return;
    
    setLoading(true);
    try {
      await base44.auth.updateMe({
        terms_accepted: true,
        terms_accepted_at: new Date().toISOString(),
        terms_version: "1.0"
      });
      
      window.location.href = createPageUrl("Dashboard");
    } catch (error) {
      console.error('Error accepting terms:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#161616] p-8">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card className="border border-white/10 bg-[#1F1F1F] backdrop-blur-xl shadow-xl mb-8">
            <CardHeader className="bg-gradient-to-r from-slate-900 to-slate-800 text-white">
              <div className="flex items-center gap-4 mb-4">
                <img src={SWAPEX_LOGO_URL} alt={BRAND_NAME} className="w-12 h-12 object-contain" />
                <div>
                  <CardTitle className="text-3xl">{BRAND_NAME}</CardTitle>
                  <p className="text-slate-300 text-sm">{BRAND_TAGLINE}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Shield className="w-6 h-6" />
                <span className="text-xl font-semibold">Terms of Service & Platform Rules</span>
              </div>
              <p className="text-slate-400 text-sm mt-2">Version 1.0 - Effective Date: {new Date().toLocaleDateString()}</p>
            </CardHeader>
            <CardContent className="p-8 space-y-8">
              
              {/* ID System */}
              <section>
                <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
                  <FileText className="w-6 h-6 text-[#26C090]" />
                  1. Unique Identification System
                </h2>
                <div className="space-y-3 text-neutral-400">
                  <p><strong>1.1 Customer ID Assignment:</strong> Each user will be assigned unique customer identification numbers:</p>
                  <ul className="list-disc ml-6 space-y-2">
                    <li>Upon registration for the Vehicle Exchange platform, you will receive a unique <strong>Exchange Customer ID</strong> (format: EX-XXXXXXXX)</li>
                    <li>Upon registration for the Premium Marketplace platform, you will receive a unique <strong>Marketplace Customer ID</strong> (format: MP-XXXXXXXX)</li>
                    <li>If you register for both platforms, you will have both unique IDs associated with your account</li>
                    <li>Customer IDs are non-transferable and remain permanently associated with your account</li>
                  </ul>
                  
                  <p className="mt-4"><strong>1.2 Vehicle ID Assignment:</strong></p>
                  <ul className="list-disc ml-6 space-y-2">
                    <li>Every vehicle listed on either platform receives a unique <strong>Vehicle Listing ID</strong></li>
                    <li>Exchange vehicles: Format VEX-XXXXXXXX</li>
                    <li>Marketplace vehicles: Format VMP-XXXXXXXX</li>
                    <li>Vehicle IDs cannot be reused even after delisting</li>
                  </ul>
                </div>
              </section>

              {/* Ownership Requirements */}
              <section>
                <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
                  <AlertTriangle className="w-6 h-6 text-red-500" />
                  2. Ownership Requirements & Prohibitions
                </h2>
                <Alert variant="destructive" className="mb-4">
                  <AlertTriangle className="w-4 h-4" />
                  <AlertDescription>
                    Violation of these requirements will result in immediate account suspension and possible legal action.
                  </AlertDescription>
                </Alert>
                <div className="space-y-3 text-neutral-400">
                  <p><strong>2.1 You CANNOT and SHALL NOT:</strong></p>
                  <ul className="list-disc ml-6 space-y-2">
                    <li>List any vehicle on behalf of another person or entity</li>
                    <li>List any stolen vehicle or vehicle obtained through fraudulent means</li>
                    <li>List any vehicle you do not wholly and legally own</li>
                    <li>List any vehicle with outstanding loans, liens, or encumbrances unless fully disclosed and properly documented</li>
                    <li>List any vehicle with a salvage, rebuilt, or branded title (automatic rejection)</li>
                    <li>List any vehicle that has not been fully paid off (proof required)</li>
                    <li>Misrepresent ownership status, vehicle condition, or any material facts</li>
                    <li>Use false, misleading, or deceptive information in any listing</li>
                  </ul>
                  
                  <p className="mt-4"><strong>2.2 Required Documentation (Private - Not Publicly Visible):</strong></p>
                  <ul className="list-disc ml-6 space-y-2">
                    <li><strong>Clean Title:</strong> You must upload a clear, legible copy of your vehicle's clean title showing you as the legal owner</li>
                    <li><strong>Proof of Payoff:</strong> If the vehicle was financed, you must provide proof of full loan payoff (payoff letter or lien release)</li>
                    <li><strong>Identity Verification:</strong> Government-issued photo ID matching the name on the title</li>
                    <li>These documents are reviewed by platform administrators only and are NOT visible to other users</li>
                    <li>Once verified, your listing will display "✓ Ownership Verified" and "✓ No Liens" badges</li>
                  </ul>

                  <p className="mt-4"><strong>2.3 Automatic Verification & Flagging System:</strong></p>
                  <ul className="list-disc ml-6 space-y-2">
                    <li>All listings undergo automated verification checks</li>
                    <li>Vehicles with salvage titles will be automatically flagged and rejected</li>
                    <li>Listings with unverified liens will be automatically placed on hold</li>
                    <li>Inconsistencies in documentation will trigger manual review</li>
                    <li>Upon rejection or flagging, you will receive immediate email notification with specific reasons</li>
                    <li>Platform administrators will be simultaneously notified for follow-up action</li>
                    <li>Repeated violations will result in permanent account termination</li>
                  </ul>
                </div>
              </section>

              {/* Comprehensive Liability Disclaimer */}
              <section>
                <h2 className="text-2xl font-bold text-white mb-4">
                  3. Comprehensive Liability Disclaimer & Hold Harmless Agreement
                </h2>
                <Alert className="mb-4 border-red-500 bg-red-50">
                  <AlertTriangle className="w-4 h-4 text-red-600" />
                  <AlertDescription className="text-red-900">
                    <strong>CRITICAL:</strong> By using this platform, you expressly acknowledge and agree to the following terms. This section is legally binding.
                  </AlertDescription>
                </Alert>
                <div className="space-y-4 text-neutral-400">
                  <p><strong>3.1 Platform Owner Non-Liability:</strong></p>
                  <p>The owners, operators, employees, managers, investors, developers, third-party partners, vendors, marketers, endorsers, recommenders, verifiers, reviewers, associates, and any affiliated parties (collectively "Platform Parties") of SWAPEX are <strong>NOT LIABLE</strong> for:</p>
                  <ul className="list-disc ml-6 space-y-2">
                    <li>Any errors, omissions, inaccuracies, or incompleteness in any listing, information, or data</li>
                    <li>Any express or implied warranties regarding vehicle quality, condition, reliability, value, or suitability</li>
                    <li>Any misrepresentations, false statements, or deceptive practices by any user or listing party</li>
                    <li>Any defects, damages, mechanical issues, or problems with any vehicle</li>
                    <li>Any disputes, disagreements, or conflicts between users</li>
                    <li>Any financial losses, damages, or injuries of any kind</li>
                    <li>Any fraudulent activities, scams, or criminal conduct by any user</li>
                    <li>Any failure to perform due diligence or obtain independent verification</li>
                    <li>Any consequences arising from transactions conducted through this platform</li>
                  </ul>

                  <p className="mt-4"><strong>3.2 Hold Harmless & Indemnification Agreement:</strong></p>
                  <p>By using this platform, you <strong>EXPRESSLY AGREE TO:</strong></p>
                  <ul className="list-disc ml-6 space-y-2">
                    <li><strong>Hold Harmless:</strong> You agree to hold all Platform Parties completely harmless from any and all liabilities, claims, lawsuits, damages, losses, costs, and expenses (including attorney fees) arising from your use of this platform</li>
                    <li><strong>Release of Claims:</strong> You release all Platform Parties from any past, present, or future claims related to your participation in vehicle exchanges or sales</li>
                    <li><strong>Indemnify:</strong> You agree to defend, indemnify, and hold harmless all Platform Parties against any third-party claims arising from your actions</li>
                    <li><strong>Waive Rights:</strong> You waive any right to join class actions or seek injunctive relief against Platform Parties</li>
                  </ul>

                  <p className="mt-4"><strong>3.3 Voluntary Participation & Assumption of Risk:</strong></p>
                  <ul className="list-disc ml-6 space-y-2">
                    <li>You acknowledge that you use this platform <strong>VOLUNTARILY</strong> and at <strong>YOUR OWN RISK</strong></li>
                    <li>You confirm you are not under coercion, duress, undue influence, or impairment of any kind</li>
                    <li>You assume ALL risks and liabilities associated with listing, exchanging, trading, buying, or selling vehicles</li>
                    <li>You accept full legal and civil liability for your decisions and actions</li>
                    <li>You understand that participation may result in financial loss, legal disputes, or other adverse consequences</li>
                  </ul>

                  <p className="mt-4"><strong>3.4 User Responsibility for Due Diligence:</strong></p>
                  <ul className="list-disc ml-6 space-y-2">
                    <li>You are <strong>SOLELY RESPONSIBLE</strong> for conducting your own due diligence, research, and verification</li>
                    <li>You must independently verify all vehicle information, condition, history, and value</li>
                    <li>You are strongly encouraged to:</li>
                    <ul className="list-circle ml-8 space-y-1">
                      <li>Conduct thorough in-person inspections before any transaction</li>
                      <li>Hire qualified mechanics or inspection services</li>
                      <li>Obtain independent vehicle history reports</li>
                      <li>Review all documentation with legal counsel</li>
                      <li>Verify ownership and lien status through official channels</li>
                      <li>Test drive vehicles under various conditions</li>
                      <li>Research fair market values through multiple sources</li>
                    </ul>
                    <li>Platform Parties make <strong>NO EXPRESS OR IMPLIED</strong> assertions, warranties, or guarantees about:</li>
                    <ul className="list-circle ml-8 space-y-1">
                      <li>Vehicle quality, reliability, safety, or condition</li>
                      <li>Accuracy of any information provided by users</li>
                      <li>Validity or legitimacy of any offer or listing</li>
                      <li>Truthfulness of user representations</li>
                      <li>Value, pricing, or market conditions</li>
                    </ul>
                  </ul>

                  <p className="mt-4"><strong>3.5 User Accountability & Consequences:</strong></p>
                  <ul className="list-disc ml-6 space-y-2">
                    <li>You are fully accountable for your decision to list, exchange, trade, buy, or sell any vehicle</li>
                    <li>You acknowledge that decisions made on this platform may have significant financial and legal consequences</li>
                    <li>You accept complete responsibility for any losses, damages, disputes, or legal issues arising now or in the future</li>
                    <li>You understand that Platform Parties cannot and will not intervene in disputes between users</li>
                    <li>You agree that any disputes must be resolved directly between parties or through appropriate legal channels</li>
                  </ul>

                  <p className="mt-4"><strong>3.6 Information Accuracy Disclaimer:</strong></p>
                  <ul className="list-disc ml-6 space-y-2">
                    <li>All information on this platform is provided "AS-IS" without warranty of any kind</li>
                    <li>Users are responsible for the accuracy of information they provide</li>
                    <li>Platform Parties do not verify, endorse, or guarantee any user-provided information</li>
                    <li>Information may be incomplete, outdated, inaccurate, or misleading</li>
                    <li>Platform Parties are not responsible for any consequences resulting from reliance on platform information</li>
                  </ul>
                </div>
              </section>

              {/* Additional Rules */}
              <section>
                <h2 className="text-2xl font-bold text-white mb-4">
                  4. Additional Platform Rules & Regulations
                </h2>
                <div className="space-y-3 text-neutral-400">
                  <p><strong>4.1 Code of Conduct:</strong></p>
                  <ul className="list-disc ml-6 space-y-2">
                    <li>You must conduct all interactions professionally and respectfully</li>
                    <li>You must provide honest, accurate, and complete information</li>
                    <li>You must respond promptly to inquiries and requests</li>
                    <li>You must honor commitments and agreements made through the platform</li>
                    <li>You must report any suspicious activity or violations to platform administrators</li>
                  </ul>

                  <p className="mt-4"><strong>4.2 Transaction Requirements:</strong></p>
                  <ul className="list-disc ml-6 space-y-2">
                    <li>All exchanges and sales must include proper legal documentation</li>
                    <li>Platform-generated contracts and bills of sale must be signed by all parties</li>
                    <li>At least one witness (preferably family member) must be present for all transactions</li>
                    <li>Payment must be made in person after physical vehicle inspection</li>
                    <li>Accepted payment methods: Cash, cashier's check, wire transfer</li>
                    <li>Personal checks are not recommended due to fraud risk</li>
                  </ul>

                  <p className="mt-4"><strong>4.3 Privacy & Data Protection:</strong></p>
                  <ul className="list-disc ml-6 space-y-2">
                    <li>Verification documents are kept strictly confidential</li>
                    <li>Personal information is protected and not sold to third parties</li>
                    <li>You must not share or misuse other users' contact information</li>
                  </ul>

                  <p className="mt-4"><strong>4.4 Account Termination:</strong></p>
                  <p>Platform Parties reserve the right to suspend or terminate accounts for:</p>
                  <ul className="list-disc ml-6 space-y-2">
                    <li>Violation of any term or rule</li>
                    <li>Fraudulent activity or misrepresentation</li>
                    <li>Repeated policy violations</li>
                    <li>Abusive or threatening behavior</li>
                    <li>Legal requirements or court orders</li>
                    <li>Any reason deemed necessary to protect platform integrity</li>
                  </ul>

                  <p className="mt-4"><strong>4.5 Governing Law & Dispute Resolution:</strong></p>
                  <ul className="list-disc ml-6 space-y-2">
                    <li>These terms are governed by the laws of [Jurisdiction]</li>
                    <li>Any disputes must be resolved through binding arbitration</li>
                    <li>You waive the right to jury trial or class action participation</li>
                  </ul>

                  <p className="mt-4"><strong>4.6 Modifications to Terms:</strong></p>
                  <ul className="list-disc ml-6 space-y-2">
                    <li>Platform Parties reserve the right to modify these terms at any time</li>
                    <li>Continued use after changes constitutes acceptance of modified terms</li>
                    <li>You are responsible for regularly reviewing terms for updates</li>
                  </ul>
                </div>
              </section>

              {/* Acknowledgment */}
              <section>
                <Card className="border-2 border-[#26C090] bg-[#26C090]/10">
                  <CardContent className="pt-6">
                    <h3 className="text-xl font-bold text-white mb-4">
                      Acknowledgment & Agreement
                    </h3>
                    <div className="space-y-3 text-neutral-400 mb-6">
                      <p>By checking the box below and clicking "I Accept", you acknowledge that:</p>
                      <ul className="list-disc ml-6 space-y-1">
                        <li>You have read, understood, and agree to all terms and conditions</li>
                        <li>You understand the ownership requirements and prohibitions</li>
                        <li>You accept full responsibility and liability for your platform usage</li>
                        <li>You agree to hold Platform Parties harmless from all claims</li>
                        <li>You will conduct proper due diligence on all transactions</li>
                        <li>You are using this platform voluntarily and at your own risk</li>
                        <li>You understand this is a legally binding agreement</li>
                      </ul>
                    </div>

                    <div className="flex items-start gap-3 mb-6">
                      <Checkbox
                        id="accept-terms"
                        checked={accepted}
                        onCheckedChange={setAccepted}
                      />
                      <label htmlFor="accept-terms" className="text-sm font-medium text-white cursor-pointer">
                        I have read, understood, and agree to these Terms of Service, Platform Rules, and Hold Harmless Agreement. I acknowledge this is a legally binding contract.
                      </label>
                    </div>

                    <Button
                      onClick={handleAccept}
                      disabled={!accepted || loading}
                      className="w-full bg-[#26C090] hover:bg-[#1FA87C] text-black py-6 text-lg"
                    >
                      {loading ? 'Processing...' : (
                        <>
                          <CheckCircle2 className="w-5 h-5 mr-2" />
                          I Accept - Proceed to Platform
                        </>
                      )}
                    </Button>
                  </CardContent>
                </Card>
              </section>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}