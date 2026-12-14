const ZONE_GUIDANCE = {
  residential: {
    label: 'Residential',
    note: 'Residential plots typically require compliance with density, setback, height and access rules in the applicable district land-use plan.',
  },
  commercial: {
    label: 'Commercial / mixed-use',
    note: 'Commercial proposals usually need additional scrutiny on parking, access, fire safety and compatibility with the surrounding zone.',
  },
  industrial: {
    label: 'Industrial',
    note: 'Industrial use is normally restricted to designated zones and requires environmental and infrastructure checks.',
  },
  agricultural: {
    label: 'Agricultural',
    note: 'Agricultural land is generally not buildable without an approved change of use. Confirm zoning before committing.',
  },
  unknown: {
    label: 'Not sure',
    note: 'Zoning must be confirmed with the local One Stop Centre or via KUBAKA before design work is finalised.',
  },
};

const DISCLAIMER =
  'This is a preliminary self-assessment only. Urugo does not issue permits, certify zoning or guarantee construction approval. Always confirm with the City of Kigali / district One Stop Centre and submit applications through the official KUBAKA platform (kubaka.gov.rw).';

export const assessLand = (payload = {}) => {
  const zoneKey = ZONE_GUIDANCE[payload.zoneType] ? payload.zoneType : 'unknown';
  const zone = ZONE_GUIDANCE[zoneKey];
  const parcelSize = Number(payload.parcelSizeSqm) || 0;

  const checks = [
    {
      key: 'land_title',
      label: 'Land title or proof of ownership available',
      status: payload.hasLandTitle ? 'complete' : 'missing',
      guidance: 'A clean title or documented ownership is normally the first requirement.',
    },
    {
      key: 'survey_plan',
      label: 'Survey / cadastral plan available',
      status: payload.hasSurveyPlan ? 'complete' : 'missing',
      guidance: 'A recent survey plan helps confirm boundaries and the parcel identifier.',
    },
    {
      key: 'zoning',
      label: 'Proposed use matches the zone',
      status: zoneKey === 'unknown' ? 'review' : payload.zoneConfirmed ? 'complete' : 'review',
      guidance: 'Ask the One Stop Centre to confirm the zoning and plot coverage for your parcel.',
    },
    {
      key: 'drawings',
      label: 'Drawings prepared by a licensed professional',
      status: payload.hasApprovedDrawings ? 'complete' : 'review',
      guidance: 'Architectural and structural drawings must be prepared and signed by licensed professionals.',
    },
    {
      key: 'utilities',
      label: 'Road, water and electricity access confirmed',
      status: payload.hasUtilities ? 'complete' : 'review',
      guidance: 'Confirm the service connection points and any utility wayleaves before construction.',
    },
    {
      key: 'slope',
      label: 'Site conditions reviewed (slope, drainage, flood risk)',
      status: payload.siteConditionsReviewed ? 'complete' : 'review',
      guidance: 'Kigali’s hills mean slope stability and stormwater management need early attention.',
    },
  ];

  const complete = checks.filter((item) => item.status === 'complete').length;
  const missing = checks.filter((item) => item.status === 'missing').length;
  const review = checks.filter((item) => item.status === 'review').length;
  const score = Math.round(((complete + review * 0.4) / checks.length) * 100);

  let readiness = 'Early stage';
  if (missing === 0 && complete >= 5) readiness = 'Promising';
  else if (missing === 0 && complete >= 3) readiness = 'Progressing';
  else if (missing === 0) readiness = 'Needs review';

  const requiredDocuments = [
    'National ID or passport of the owner',
    'Land title or ownership documentation',
    'Survey / cadastral plan with parcel identifier',
    'Architectural drawings signed by a licensed architect',
    'Structural drawings signed by a licensed engineer',
    'Site plan showing access, setbacks and parking',
    'Proof of payment of applicable fees',
  ];

  if (zoneKey === 'commercial') {
    requiredDocuments.push('Fire safety and accessibility details');
  }
  if (parcelSize > 1000) {
    requiredDocuments.push('Stormwater / drainage management plan');
  }

  const nextSteps = [
    'Confirm the parcel’s zoning and plot coverage at the local One Stop Centre.',
    'Assemble the ownership, survey and professional drawings listed below.',
    'Create an account on the official KUBAKA platform and follow the permit checklist.',
    'Track the application online and respond to any request for additional documents.',
  ];

  if (zoneKey === 'agricultural') {
    nextSteps.unshift('Investigate whether a change of land use is possible before any design spend.');
  }

  return {
    preliminary: true,
    readiness,
    score,
    summary: `Preliminary review: ${complete} of ${checks.length} readiness items complete, ${review} need verification.`,
    zone: zone.label,
    zoneNote: zone.note,
    checks,
    requiredDocuments,
    nextSteps,
    resources: [
      { label: 'KUBAKA building permit platform', url: 'https://kubaka.gov.rw/' },
      { label: 'Rwanda Housing Authority', url: 'https://www.rha.gov.rw/' },
    ],
    disclaimer: DISCLAIMER,
  };
};
