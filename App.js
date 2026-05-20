import React, { useState } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  ScrollView, 
  TouchableOpacity, 
  TextInput, 
  ActivityIndicator, 
  SafeAreaView, 
  StatusBar,
  Dimensions
} from 'react-native';
import axios from 'axios';

const { width } = Dimensions.get('window');
const BACKEND_URL = 'http://192.168.1.2:8080'; // Updated to your PC's actual local IP for Mobile Expo App

// Pre-defined templates in Roman Urdu and English
const SCENARIOS = [
  {
    id: 'flood_clifton',
    title: '🌊 Clifton Flooding',
    desc: 'Roman Urdu flood alert',
    scenario: 'flooding',
    text: 'Dreadful rain in Clifton! Clifton Underpass mein bohat pani bhar gaya hai, emergency. Rasta bilkul band hai and several gaari phans chuki hain!'
  },
  {
    id: 'heat_saddar',
    title: '🔥 Saddar Heatwave',
    desc: 'Severe heat advisory',
    scenario: 'heatwave',
    text: 'Saddar mein shadeed garmi aur luan chal rahi hain. Temperature 47 degrees touch kar raha hai! Sun stroke risk high hai area mein.'
  },
  {
    id: 'crash_faisal',
    title: '🚗 Shahrae Faisal Accident',
    desc: 'Heavy traffic congestion',
    scenario: 'normal', // Triggers general blockage/accident response
    text: 'Huge road accident on Shahrae Faisal near PECHS! Truck and car collided. Traffic is fully jammed and blocked, please avoid!'
  }
];

export default function App() {
  const [socialText, setSocialText] = useState('');
  const [scenario, setScenario] = useState('flooding'); // flooding | heatwave | normal
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [isFallback, setIsFallback] = useState(false);
  const [activeArea, setActiveArea] = useState(null);

  // Fallback high-fidelity simulation if local backend is offline
  const runLocalSimulation = (text, type) => {
    setIsFallback(true);
    let extractedLocation = 'Karachi Central';
    let cleanText = text.toLowerCase();
    
    if (cleanText.includes('clifton')) extractedLocation = 'Clifton';
    else if (cleanText.includes('saddar')) extractedLocation = 'Saddar';
    else if (cleanText.includes('faisal')) extractedLocation = 'Shahrae Faisal';
    else if (cleanText.includes('gulshan')) extractedLocation = 'Gulshan';
    else if (cleanText.includes('lyari')) extractedLocation = 'Lyari';
    else if (cleanText.includes('korangi')) extractedLocation = 'Korangi';

    setActiveArea(extractedLocation);

    const ticketId = 'TKT-' + Math.floor(100000 + Math.random() * 900000);
    const notified = Math.floor(25000 + Math.random() * 50000);

    let crisisType = 'General Disturbance';
    let severity = 'MEDIUM';
    let confidence = 55;
    let alternateRoute = 'Lyari Expressway';
    let actions = [];

    if (type === 'flooding' || cleanText.includes('pani') || cleanText.includes('flood')) {
      crisisType = 'Urban Flooding';
      severity = 'CRITICAL';
      confidence = 90;
      alternateRoute = extractedLocation === 'Clifton' ? 'Boat Basin Road' : 'University Road';
      actions = [
        { id: 'ACT001', type: 'traffic_reroute', title: 'Reroute Traffic', desc: `Redirect vehicles away from ${extractedLocation} via ${alternateRoute}.` },
        { id: 'ACT002', type: 'emergency_dispatch', title: 'Dispatch Rescue Teams', desc: 'Deploy KWSB Flood Unit and Rescue 1122.' },
        { id: 'ACT003', type: 'public_alert', title: 'Issue Public Alert', desc: 'Send SMS alerts warning citizens to avoid area.' }
      ];
    } else if (type === 'heatwave' || cleanText.includes('garmi') || cleanText.includes('heat')) {
      crisisType = 'Extreme Heatwave';
      severity = 'CRITICAL';
      confidence = 95;
      alternateRoute = 'Air-Conditioned Indoor Facilities';
      actions = [
        { id: 'ACT001', type: 'cooling_centers', title: 'Activate Cooling Centers', desc: `Open cooling relief shelters in ${extractedLocation}.` },
        { id: 'ACT002', type: 'health_alert', title: 'Health Advisory Alert', desc: 'Broadcast heatwave safety guidelines via push notifications.' },
        { id: 'ACT003', type: 'water_distribution', title: 'Emergency Water Distribution', desc: 'Deploy hydration tankers to the affected region.' }
      ];
    } else {
      crisisType = 'Road Blockage';
      severity = 'HIGH';
      confidence = 78;
      alternateRoute = 'Korangi Road';
      actions = [
        { id: 'ACT001', type: 'traffic_reroute', title: 'Reroute Traffic', desc: `Divert vehicles near ${extractedLocation} to ${alternateRoute}.` },
        { id: 'ACT002', type: 'emergency_dispatch', title: 'Dispatch Response Unit', desc: 'Deploy Traffic Police and Edhi ambulance.' },
        { id: 'ACT003', type: 'public_alert', title: 'Issue Public Alert', desc: 'Broadcast alert to map users in 5km radius.' }
      ];
    }

    const agentTrace = [
      `[Signal Ingestor Agent] Starting signal ingestion...`,
      `[Signal Ingestor Agent] Detected language: ${cleanText.includes('bohat') ? 'roman_urdu' : 'english'}`,
      `[Signal Ingestor Agent] Extracted location: ${extractedLocation}`,
      `[Signal Ingestor Agent] Found key crisis signals matching: ${type}`,
      `[Signal Ingestor Agent] ✅ Signal ingestion complete`,
      `[Crisis Detector Agent] Analyzing signals...`,
      `[Crisis Detector Agent] Crisis type identified: ${crisisType}`,
      `[Crisis Detector Agent] Confidence score: ${confidence}%`,
      `[Crisis Detector Agent] Severity level: ${severity}`,
      `[Crisis Detector Agent] ✅ Crisis detection complete`,
      `[Response Planner Agent] Generating response plan...`,
      ...actions.map(a => `[Response Planner Agent] Action ${a.id}: ${a.title} (Priority)`),
      `[Response Planner Agent] ✅ Response plan generated — ${actions.length} actions ready`,
      `[Action Executor Agent] Beginning action execution...`,
      ...actions.map(a => `[Action Executor Agent] ✅ ${a.title} — Status: EXECUTED`),
      `[Action Executor Agent] All actions executed successfully`,
      `[Outcome Reporter Agent] Compiling outcome report...`,
      `[Outcome Reporter Agent] Citizens notified: ${notified.toLocaleString()}`,
      `[Outcome Reporter Agent] Ticket ID generated: ${ticketId}`,
      `[Outcome Reporter Agent] ✅ Outcome report complete`
    ];

    setTimeout(() => {
      setResult({
        success: true,
        agent_trace: agentTrace,
        summary: {
          crisis_type: crisisType,
          location: extractedLocation,
          severity: severity,
          confidence: confidence,
          reasoning: `Based on the keywords and local context, this is a ${severity} priority ${crisisType} requiring immediate action.`,
          before: { congestion_level: '95%', alert_status: 'None', emergency_response: 'Not deployed' },
          after: { congestion_level: '35%', alert_status: 'Active', emergency_response: 'Deployed' },
          impact: {
            citizens_notified: notified,
            routes_updated: actions.filter(a => a.type.includes('route')).length || 1,
            units_dispatched: Math.floor(Math.random() * 3) + 2,
            ticket_id: ticketId,
            congestion_reduction: '60%',
            response_time_minutes: 12
          }
        }
      });
      setLoading(false);
    }, 1200);
  };

  const handleSelectTemplate = (template) => {
    setSocialText(template.text);
    setScenario(template.scenario);
  };

  const runOrchestrator = async () => {
    if (!socialText.trim()) {
      setError('Please type or select an emergency report first.');
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);
    setIsFallback(false);

    try {
      const response = await axios.post(`${BACKEND_URL}/analyze`, {
        social_text: socialText,
        scenario: scenario
      });
      
      if (response.data && response.data.success) {
        setResult(response.data);
        setActiveArea(response.data.summary.location);
        setLoading(false);
      } else {
        // Fall back to local simulation if server responds with error
        runLocalSimulation(socialText, scenario);
      }
    } catch (e) {
      console.log('FastAPI server is offline. Running high-fidelity local agent simulator...');
      runLocalSimulation(socialText, scenario);
    }
  };

  // Map areas coordinates for representation
  const AREAS = [
    { name: 'Clifton', x: '25%', y: '85%', zone: 'South', color: '#10B981' },
    { name: 'Saddar', x: '35%', y: '65%', zone: 'Central', color: '#3B82F6' },
    { name: 'Lyari', x: '15%', y: '55%', zone: 'West', color: '#8B5CF6' },
    { name: 'Shahrae Faisal', x: '55%', y: '58%', zone: 'Central', color: '#EC4899' },
    { name: 'Gulshan', x: '65%', y: '40%', zone: 'East', color: '#F59E0B' },
    { name: 'Korangi', x: '80%', y: '75%', zone: 'East', color: '#14B8A6' }
  ];

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0D0E12" />
      
      {/* HEADER */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>CIRO</Text>
          <Text style={styles.headerSubtitle}>Crisis Intelligence & Response Orchestrator</Text>
        </View>
        <View style={{alignItems: 'flex-end'}}>
          <View style={styles.telemetryBadge}>
            <View style={styles.telemetryPulse} />
            <Text style={styles.telemetryText}>SYSTEM ONLINE</Text>
          </View>
          <Text style={{color: '#06B6D4', fontSize: 9, marginTop: 6, fontWeight: 'bold', letterSpacing: 0.5}}>✨ POWERED BY GEMINI 2.5</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        
        {/* SECTION 1: TEMPLATES */}
        <Text style={styles.sectionTitle}>1. Select Crisis Template</Text>
        <View style={styles.templatesContainer}>
          {SCENARIOS.map((t) => (
            <TouchableOpacity 
              key={t.id} 
              style={styles.templateCard}
              onPress={() => handleSelectTemplate(t)}
            >
              <Text style={styles.templateTitle}>{t.title}</Text>
              <Text style={styles.templateDesc}>{t.desc}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* SECTION 2: SIMULATOR INPUT */}
        <Text style={styles.sectionTitle}>2. Signal Input Feed</Text>
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.textInput}
            multiline
            numberOfLines={3}
            placeholder="Type emergency text (supports Urdu / Roman Urdu / English)..."
            placeholderTextColor="#64748B"
            value={socialText}
            onChangeText={setSocialText}
          />

          {/* Scenario Selector */}
          <View style={styles.scenarioSelector}>
            <Text style={styles.selectorLabel}>Scenario Context:</Text>
            <View style={styles.badgeRow}>
              {['flooding', 'heatwave', 'normal'].map((s) => (
                <TouchableOpacity
                  key={s}
                  style={[
                    styles.scenarioBadge,
                    scenario === s && styles.scenarioBadgeActive,
                    scenario === s && s === 'flooding' && { backgroundColor: '#EF4444' },
                    scenario === s && s === 'heatwave' && { backgroundColor: '#F59E0B' },
                    scenario === s && s === 'normal' && { backgroundColor: '#3B82F6' }
                  ]}
                  onPress={() => setScenario(s)}
                >
                  <Text style={styles.scenarioBadgeText}>{s.toUpperCase()}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Orchestrate Action Button */}
          <TouchableOpacity 
            style={styles.actionButton} 
            onPress={runOrchestrator}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" size="small" />
            ) : (
              <Text style={styles.actionButtonText}>⚡ RUN MULTI-AGENT PIPELINE</Text>
            )}
          </TouchableOpacity>

          {error && <Text style={styles.errorText}>{error}</Text>}
        </View>

        {/* SECTION 3: KARACHI TELEMETRY GRAPHICS */}
        <Text style={styles.sectionTitle}>3. Karachi Telemetry Map</Text>
        <View style={styles.mapFrame}>
          <Text style={styles.mapLabel}>KARACHI OPERATIONS GRID TELEMETRY</Text>
          
          <View style={styles.mapGrid}>
            {/* Draw Simulated Highway grid lines */}
            <View style={[styles.gridRoad, { top: '50%', left: 0, right: 0, transform: [{ rotate: '-10deg' }] }]} />
            <View style={[styles.gridRoad, { left: '40%', top: 0, bottom: 0, transform: [{ rotate: '15deg' }] }]} />
            
            {AREAS.map((a) => {
              const isAffected = activeArea && a.name.toLowerCase().includes(activeArea.toLowerCase());
              return (
                <View 
                  key={a.name}
                  style={[
                    styles.mapNode, 
                    { left: a.x, top: a.y },
                    isAffected && styles.mapNodeAffected
                  ]}
                >
                  <View style={[
                    styles.nodeDot, 
                    { backgroundColor: isAffected ? '#EF4444' : a.color }
                  ]} />
                  <Text style={[styles.nodeText, isAffected && styles.nodeTextAffected]}>
                    {a.name} {isAffected ? '⚠️' : ''}
                  </Text>
                </View>
              );
            })}
          </View>
          {activeArea && (
            <View style={styles.alertBanner}>
              <Text style={styles.alertBannerText}>
                🚨 INCIDENT CORRELATION: Threat isolated at <Text style={{fontWeight: 'bold', color: '#F87171'}}>{activeArea}</Text>
              </Text>
            </View>
          )}
        </View>

        {/* SECTION 4: AGENT PIPELINE MONITOR */}
        {result && (
          <View style={styles.resultContainer}>
            <View style={styles.resultHeader}>
              <Text style={styles.resultTitle}>📡 Live Orchestration Pipeline</Text>
              {isFallback && <Text style={styles.fallbackPill}>OFFLINE SIMULATION ACTIVE</Text>}
            </View>

            {/* Metrics Dashboard */}
            <View style={styles.dashboardRow}>
              <View style={styles.metricCard}>
                <Text style={styles.metricLabel}>SEVERITY</Text>
                <Text style={[
                  styles.metricValue, 
                  result.summary.severity === 'CRITICAL' ? {color: '#EF4444'} : {color: '#F59E0B'}
                ]}>
                  {result.summary.severity}
                </Text>
              </View>
              <View style={styles.metricCard}>
                <Text style={styles.metricLabel}>CONFIDENCE</Text>
                <Text style={[styles.metricValue, {color: '#10B981'}]}>{result.summary.confidence}%</Text>
              </View>
              <View style={styles.metricCard}>
                <Text style={styles.metricLabel}>TICKET ID</Text>
                <Text style={[styles.metricValue, {color: '#3B82F6'}]}>{result.summary.impact.ticket_id}</Text>
              </View>
            </View>

            {/* AI Reasoning */}
            <Text style={styles.subSectionTitle}>AI Situation Reasoning</Text>
            <View style={styles.reasoningBox}>
              <Text style={styles.reasoningText}>"{result.summary.reasoning || 'Analyzing crisis signatures...'}"</Text>
            </View>

            {/* Before / After Metrics */}
            <Text style={styles.subSectionTitle}>Before / After Congestion Recovery</Text>
            <View style={styles.meterContainer}>
              <Text style={styles.meterLabel}>Initial Congestion Level: {result.summary.before.congestion_level}</Text>
              <View style={styles.meterBarOuter}>
                <View style={[styles.meterBarInner, { width: result.summary.before.congestion_level.includes('%') ? result.summary.before.congestion_level : '95%', backgroundColor: '#EF4444' }]} />
              </View>

              <Text style={[styles.meterLabel, {marginTop: 10}]}>Recovered Congestion Level: {result.summary.after.congestion_level}</Text>
              <View style={styles.meterBarOuter}>
                <View style={[styles.meterBarInner, { width: result.summary.after.congestion_level.includes('%') ? result.summary.after.congestion_level : '35%', backgroundColor: '#10B981' }]} />
              </View>
            </View>

            {/* Impact Readouts */}
            <View style={styles.impactGrid}>
              <View style={styles.impactItem}>
                <Text style={styles.impactNum}>{result.summary.impact.citizens_notified.toLocaleString()}</Text>
                <Text style={styles.impactText}>Citizens Warned</Text>
              </View>
              <View style={styles.impactItem}>
                <Text style={styles.impactNum}>{result.summary.impact.units_dispatched}</Text>
                <Text style={styles.impactText}>Dispatched Units</Text>
              </View>
              <View style={styles.impactItem}>
                <Text style={styles.impactNum}>{result.summary.impact.response_time_minutes}m</Text>
                <Text style={styles.impactText}>Response Time</Text>
              </View>
            </View>

            {/* Scrolling Logs Trace */}
            <Text style={styles.subSectionTitle}>System Agent Logs Trace</Text>
            <ScrollView style={styles.logsConsole} nestedScrollEnabled>
              {result.agent_trace.map((log, index) => (
                <Text key={index} style={styles.consoleText}>
                  {log.startsWith('[Action') ? '⚡ ' : log.startsWith('[Crisis') ? '🔍 ' : '📡 '} {log}
                </Text>
              ))}
            </ScrollView>
          </View>
        )}

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0D0E12',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
    backgroundColor: '#111317',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#06B6D4',
    letterSpacing: 2,
  },
  headerSubtitle: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },
  telemetryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#334155',
  },
  telemetryPulse: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#10B981',
    marginRight: 6,
  },
  telemetryText: {
    fontSize: 9,
    fontWeight: 'bold',
    color: '#10B981',
    letterSpacing: 1,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#F1F5F9',
    marginTop: 20,
    marginBottom: 10,
    letterSpacing: 0.5,
  },
  templatesContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 5,
  },
  templateCard: {
    flex: 1,
    backgroundColor: '#1E2026',
    borderWidth: 1,
    borderColor: '#2D3139',
    borderRadius: 10,
    padding: 12,
    marginHorizontal: 4,
    justifyContent: 'center',
  },
  templateTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#E2E8F0',
  },
  templateDesc: {
    fontSize: 9,
    color: '#64748B',
    marginTop: 4,
  },
  inputContainer: {
    backgroundColor: '#15171E',
    borderWidth: 1,
    borderColor: '#262932',
    borderRadius: 12,
    padding: 14,
  },
  textInput: {
    backgroundColor: '#0D0E12',
    borderWidth: 1,
    borderColor: '#262932',
    borderRadius: 8,
    color: '#E2E8F0',
    padding: 12,
    fontSize: 13,
    textAlignVertical: 'top',
  },
  scenarioSelector: {
    marginTop: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  selectorLabel: {
    fontSize: 12,
    color: '#94A3B8',
  },
  badgeRow: {
    flexDirection: 'row',
  },
  scenarioBadge: {
    backgroundColor: '#1E293B',
    paddingVertical: 5,
    paddingHorizontal: 8,
    borderRadius: 4,
    marginLeft: 6,
  },
  scenarioBadgeActive: {
    shadowColor: '#FFF',
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  scenarioBadgeText: {
    fontSize: 9,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  actionButton: {
    backgroundColor: '#06B6D4',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 16,
    shadowColor: '#06B6D4',
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 5,
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 13,
    letterSpacing: 1,
  },
  errorText: {
    color: '#EF4444',
    fontSize: 12,
    marginTop: 10,
    textAlign: 'center',
  },
  mapFrame: {
    backgroundColor: '#111317',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 12,
    padding: 12,
  },
  mapLabel: {
    fontSize: 10,
    color: '#475569',
    fontWeight: 'bold',
    letterSpacing: 1.5,
    textAlign: 'center',
    marginBottom: 10,
  },
  mapGrid: {
    height: 180,
    backgroundColor: '#08090C',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#15171C',
    position: 'relative',
    overflow: 'hidden',
  },
  gridRoad: {
    position: 'absolute',
    height: 2,
    backgroundColor: '#1E293B',
    opacity: 0.6,
  },
  mapNode: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
  },
  mapNodeAffected: {
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    borderRadius: 6,
    paddingHorizontal: 4,
    paddingVertical: 2,
  },
  nodeDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 4,
  },
  nodeText: {
    fontSize: 9,
    fontWeight: 'bold',
    color: '#64748B',
  },
  nodeTextAffected: {
    color: '#F87171',
    fontWeight: 'bold',
  },
  alertBanner: {
    marginTop: 10,
    backgroundColor: 'rgba(220, 38, 38, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(220, 38, 38, 0.3)',
    borderRadius: 8,
    padding: 8,
    alignItems: 'center',
  },
  alertBannerText: {
    color: '#FCA5A5',
    fontSize: 11,
  },
  resultContainer: {
    marginTop: 20,
    backgroundColor: '#15171E',
    borderWidth: 1,
    borderColor: '#262932',
    borderRadius: 12,
    padding: 16,
  },
  resultHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#262932',
    paddingBottom: 10,
    marginBottom: 14,
  },
  resultTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#06B6D4',
  },
  fallbackPill: {
    backgroundColor: '#78350F',
    color: '#F59E0B',
    fontSize: 8,
    fontWeight: 'bold',
    paddingVertical: 3,
    paddingHorizontal: 6,
    borderRadius: 4,
  },
  dashboardRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  metricCard: {
    flex: 1,
    backgroundColor: '#0F1115',
    borderWidth: 1,
    borderColor: '#262932',
    borderRadius: 8,
    padding: 10,
    alignItems: 'center',
    marginHorizontal: 3,
  },
  metricLabel: {
    fontSize: 8,
    color: '#64748B',
    fontWeight: 'bold',
  },
  metricValue: {
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 6,
  },
  reasoningBox: {
    backgroundColor: 'rgba(6, 182, 212, 0.1)',
    borderLeftWidth: 3,
    borderLeftColor: '#06B6D4',
    padding: 10,
    marginBottom: 16,
    borderRadius: 4,
    borderTopRightRadius: 8,
    borderBottomRightRadius: 8,
  },
  reasoningText: {
    color: '#E2E8F0',
    fontSize: 11,
    fontStyle: 'italic',
    lineHeight: 16,
  },
  subSectionTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#94A3B8',
    marginBottom: 8,
    marginTop: 6,
    letterSpacing: 0.5,
  },
  meterContainer: {
    backgroundColor: '#0F1115',
    borderWidth: 1,
    borderColor: '#22252E',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  meterLabel: {
    fontSize: 10,
    color: '#94A3B8',
    marginBottom: 4,
  },
  meterBarOuter: {
    height: 8,
    backgroundColor: '#1E293B',
    borderRadius: 4,
    overflow: 'hidden',
  },
  meterBarInner: {
    height: '100%',
    borderRadius: 4,
  },
  impactGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  impactItem: {
    flex: 1,
    backgroundColor: '#0F1115',
    borderWidth: 1,
    borderColor: '#22252E',
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
    marginHorizontal: 4,
  },
  impactNum: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#E2E8F0',
  },
  impactText: {
    fontSize: 9,
    color: '#64748B',
    marginTop: 4,
  },
  logsConsole: {
    height: 140,
    backgroundColor: '#090A0D',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 8,
    padding: 10,
  },
  consoleText: {
    fontFamily: 'monospace',
    fontSize: 10,
    color: '#38BDF8',
    marginBottom: 6,
    lineHeight: 14,
  }
});
