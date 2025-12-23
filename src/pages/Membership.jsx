import React from "react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";

export default function MembershipPage() {
  const navigate = useNavigate();
  
  React.useEffect(() => {
    navigate(createPageUrl("Pricing"));
  }, [navigate]);

  return null;
}