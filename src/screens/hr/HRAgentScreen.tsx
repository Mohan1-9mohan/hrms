import React, { useState, useEffect, useRef } from "react";
import {
  View, Text, StyleSheet, FlatList, TextInput,
  TouchableOpacity, KeyboardAvoidingView, Platform,
  ActivityIndicator, ScrollView, Modal,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { DrawerActions, useNavigation } from "@react-navigation/native";
import { useSelector } from "react-redux";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { RootState } from "../../store";
import AnimatedOrb from "../../components/AnimatedOrb";
import api from "../../services/api";
import { useTheme } from "../../context/ThemeContext";

const HR_ACCENT = "#0343a8";
const BASE_URL = "https://hrms-backend-biit.onrender.com";

const TOPIC_COLORS: Record<string, string> = {
  pto: "#0343a8",
  benefits: "#7B1FA2",
  payroll: "#1565C0",
  general: "#00796B",
  leave: "#0343a8",
};

const TOPIC_ICONS: Record<string, string> = {
  pto: "beach",
  benefits: "heart-outline",
  payroll: "cash",
  general: "help-circle-outline",
  leave: "calendar-check",
};

const QUICK_SUGGESTIONS = [
  "How do I apply for PTO?",
  "Explain my latest payslip",
  "What benefits are available?",
  "I need HR to review an edge case",
  "What is the leave policy?",
  "How many leaves do I have?",
];

const LEAVE_TYPE_OPTIONS = [
  { label: "Casual Leave", value: "casual" },
  { label: "Sick Leave", value: "sick" },
  { label: "Earned Leave", value: "earned" },
  { label: "Paid Leave", value: "paid" },
  { label: "Unpaid Leave", value: "unpaid" },
];

const RELATIONSHIP_OPTIONS = [
  { label: "Self", value: "self" },
  { label: "Spouse", value: "spouse" },
  { label: "Child", value: "child" },
  { label: "Parent", value: "parent" },
];

interface ChatMessage {
  id: string;
  type: "user" | "agent";
  text: string;
  topic?: string;
  confidence?: number;
  sources?: string[];
  escalated?: boolean;
  ticket?: Record<string, unknown> | null;
  timestamp: string;
}

interface TicketItem {
  id: string;
  ticket_code: string;
  subject: string;
  category: string;
  priority: string;
  status: string;
  employee_name: string;
  created_date: string;
}

interface DropdownOption {
  label: string;
  value: string;
}

const priorityColor = (p: string) => {
  if (p === "high") return "#F44336";
  if (p === "medium") return "#FF6F00";
  return "#00C853";
};

const parseDateInput = (value: string): string | null => {
  const match = value.trim().match(/^(\d{2})-(\d{2})-(\d{4})$/);
  if (!match) return null;
  const [, dd, mm, yyyy] = match;
  return `${yyyy}-${mm}-${dd}`;
};

const Dropdown = ({
  value,
  options,
  placeholder,
  onSelect,
  C,
}: {
  value: string;
  options: DropdownOption[];
  placeholder: string;
  onSelect: (v: string) => void;
  C: any;
}) => {
  const [open, setOpen] = useState(false);
  const selected = options.find((o) => o.value === value);
  return (
    <>
      <TouchableOpacity
        style={[styles.fieldDropdown, { backgroundColor: C.fieldInputBg, borderColor: C.fieldInputBorder }]}
        onPress={() => setOpen(true)}
      >
        <Text style={selected ? [styles.dropdownValueText, { color: C.textPrimary }] : [styles.dropdownPlaceholderText, { color: C.placeholder }]}>
          {selected ? selected.label : placeholder}
        </Text>
        <MaterialCommunityIcons name="chevron-down" size={18} color={C.textSecondary} />
      </TouchableOpacity>
      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <TouchableOpacity style={[styles.modalOverlay, { backgroundColor: C.modalOverlayBg }]} activeOpacity={1} onPress={() => setOpen(false)}>
          <View style={[styles.dropdownModal, { backgroundColor: C.dropdownModalBg, borderColor: C.cardBorder }]}>
            {options.map((opt) => (
              <TouchableOpacity
                key={opt.value}
                style={styles.dropdownOption}
                onPress={() => {
                  onSelect(opt.value);
                  setOpen(false);
                }}
              >
                <Text style={[styles.dropdownOptionText, { color: C.textPrimary }]}>{opt.label}</Text>
                {opt.value === value && <MaterialCommunityIcons name="check" size={16} color={HR_ACCENT} />}
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>
    </>
  );
};

const ActionCard = ({
  icon,
  title,
  subtitle,
  expanded,
  onToggle,
  children,
  C,
}: {
  icon: string;
  title: string;
  subtitle: string;
  expanded: boolean;
  onToggle: () => void;
  children: React.ReactNode;
  C: any;
}) => (
  <View style={[styles.actionCard, { backgroundColor: C.cardBg, borderColor: C.cardBorder }]}>
    <TouchableOpacity style={styles.actionCardHeader} onPress={onToggle}>
      <View style={[styles.actionCardIconWrap, { backgroundColor: C.iconWrapBg }]}>
        <MaterialCommunityIcons name={icon as any} size={20} color={HR_ACCENT} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[styles.actionCardTitle, { color: C.textPrimary }]}>{title}</Text>
        <Text style={[styles.actionCardSubtitle, { color: C.textSecondary }]}>{subtitle}</Text>
      </View>
      <MaterialCommunityIcons name={expanded ? "chevron-up" : "chevron-down"} size={22} color={C.textSecondary} />
    </TouchableOpacity>
    {expanded && <View style={styles.actionCardBody}>{children}</View>}
  </View>
);

const HRAgentScreen = () => {
  const navigation = useNavigation<any>();
  const user = useSelector((state: RootState) => state.auth.user);
  const { resolvedMode } = useTheme();
  const isLight = resolvedMode === "light";

  const C = {
    bg: isLight ? "#F5F5F7" : "#0D0D0D",
    gradient: isLight
      ? (["#EAF1FB", "#F0F4FF", "#F5F5F7"] as const)
      : (["#000a1a", "#080f20", "#0D0D0D"] as const),
    orb1: isLight ? "rgba(3, 67, 168, 0.12)" : "rgba(3, 67, 168, 0.2)",
    orb2: isLight ? "rgba(3, 67, 168, 0.08)" : "rgba(3, 67, 168, 0.12)",
    menuIconColor: isLight ? "#1A1A1A" : "#FFFFFF",
    textPrimary: isLight ? "#1A1A1A" : "#FFFFFF",
    textSecondary: isLight ? "#5A5A5A" : "#A0A0A0",
    tabRowBg: isLight ? "#FFFFFF" : "rgba(255,255,255,0.05)",
    tabRowBorder: isLight ? "rgba(0,0,0,0.08)" : "rgba(255,255,255,0.08)",
    suggestionBg: isLight ? "rgba(3,67,168,0.08)" : "rgba(3,67,168,0.15)",
    suggestionBorder: isLight ? "rgba(3,67,168,0.25)" : "rgba(3,67,168,0.4)",
    suggestionText: isLight ? "#0343a8" : "#6ba3ff",
    bubbleAgentBg: isLight ? "#FFFFFF" : "rgba(255,255,255,0.06)",
    bubbleAgentBorder: isLight ? "rgba(0,0,0,0.08)" : "rgba(255,255,255,0.1)",
    bubbleTimeAgent: isLight ? "#8A8A8A" : "#555",
    confidenceBarBg: isLight ? "rgba(0,0,0,0.08)" : "rgba(255,255,255,0.1)",
    userAvatarBg: isLight ? "rgba(3,67,168,0.1)" : "rgba(255,255,255,0.1)",
    userAvatarBorder: isLight ? "rgba(3,67,168,0.25)" : "rgba(255,255,255,0.2)",
    userAvatarText: isLight ? "#0343a8" : "#FFFFFF",
    escalateBg: isLight ? "rgba(0,0,0,0.04)" : "rgba(255,255,255,0.04)",
    escalateBorder: isLight ? "rgba(0,0,0,0.10)" : "rgba(255,255,255,0.1)",
    inputBarBg: isLight ? "#FFFFFF" : "rgba(255,255,255,0.03)",
    inputBarBorder: isLight ? "rgba(0,0,0,0.08)" : "rgba(255,255,255,0.08)",
    inputPillBg: isLight ? "rgba(3,67,168,0.05)" : "rgba(255,255,255,0.08)",
    inputPillBorder: isLight ? "rgba(3,67,168,0.2)" : "rgba(255,255,255,0.18)",
    placeholder: isLight ? "rgba(0,0,0,0.35)" : "rgba(255,255,255,0.35)",
    placeholderStrong: isLight ? "rgba(0,0,0,0.4)" : "rgba(255,255,255,0.45)",
    cardBg: isLight ? "rgb(170, 200, 243)" : "rgba(255,255,255,0.05)",
    cardBorder: isLight ? "rgba(3,67,168,0.18)" : "rgba(255,255,255,0.1)",
    iconWrapBg: isLight ? "rgba(3,67,168,0.12)" : "rgba(3,67,168,0.15)",
    fieldInputBg: isLight ? "#FFFFFF" : "rgba(255,255,255,0.08)",
    fieldInputBorder: isLight ? "rgba(3,67,168,0.2)" : "rgba(255,255,255,0.18)",
    dropdownModalBg: isLight ? "#FFFFFF" : "#13131a",
    modalOverlayBg: "rgba(0,0,0,0.55)",
    agentIconBorder: isLight ? "rgba(0,0,0,0.15)" : "rgba(255,255,255,0.3)",
    agentAvatarBorder: isLight ? "rgba(0,0,0,0.1)" : "rgba(255,255,255,0.2)",
    primaryButtonText: "#FFFFFF",
    escalatedBadgeBg: "rgba(255,111,0,0.1)",
    escalatedBadgeBorder: "rgba(255,111,0,0.3)",
    escalateToggleActiveBg: "rgba(255,111,0,0.15)",
    escalateToggleActiveBorder: "rgba(255,111,0,0.4)",
    actionMessageSuccessBg: "rgba(0,200,83,0.1)",
    actionMessageSuccessBorder: "rgba(0,200,83,0.3)",
    actionMessageErrorBg: "rgba(244,67,54,0.1)",
    actionMessageErrorBorder: "rgba(244,67,54,0.3)",
  };

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [tickets, setTickets] = useState<TicketItem[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"chat" | "tickets" | "actions">("chat");
  const [escalateNext, setEscalateNext] = useState(false);
  const flatListRef = useRef<FlatList>(null);

  const [expandedSection, setExpandedSection] = useState<"leave" | "profile" | "benefits" | null>("leave");
  const [actionMessage, setActionMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const [leaveType, setLeaveType] = useState("casual");
  const [leaveStart, setLeaveStart] = useState("");
  const [leaveEnd, setLeaveEnd] = useState("");
  const [leaveReason, setLeaveReason] = useState("");
  const [leaveSubmitting, setLeaveSubmitting] = useState(false);

  const [phone, setPhone] = useState("");
  const [personalEmail, setPersonalEmail] = useState("");
  const [address, setAddress] = useState("");
  const [emergencyContact, setEmergencyContact] = useState("");
  const [profileSubmitting, setProfileSubmitting] = useState(false);

  const [benefitPlan, setBenefitPlan] = useState("");
  const [benefitRelationship, setBenefitRelationship] = useState("self");
  const [benefitSubmitting, setBenefitSubmitting] = useState(false);

  useEffect(() => {
    loadHistory();
    loadTickets();
  }, []);
  useEffect(() => {
    (async () => {
      const email = await getEmail();
      if (!email) return;
      try {
        await api.getAgentMessages(email);
      } catch (err) {
        console.warn("getAgentMessages call failed:", err);
      }
    })();
  }, []);

  const getEmail = async (): Promise<string | null> => {
    return user?.email || await AsyncStorage.getItem("sync_hr_access_token");
  };

  const getAuthHeaders = (email: string) => ({
    "Content-Type": "application/json",
    "Authorization": `Bearer ${email}`,
  });

  const loadHistory = async () => {
    const email = await getEmail();
    if (!email) { setHistoryLoading(false); return; }
    setHistoryLoading(true);
    try {
      const response = await fetch(`${BASE_URL}/api/hr-virtual-agent/messages?limit=20`, {
        method: "GET",
        headers: getAuthHeaders(email),
      });
      if (!response.ok) throw new Error("Authentication required");
      const data = await response.json();
      const history = Array.isArray(data) ? data : (data.data || data.items || data.results || []);
      const mapped: ChatMessage[] = [];
      [...history].reverse().forEach((h: any) => {
        if (h.question) {
          mapped.push({ id: `q-${h.id}`, type: "user", text: h.question, timestamp: h.created_date || new Date().toISOString() });
        }
        if (h.answer) {
          mapped.push({ id: `a-${h.id}`, type: "agent", text: h.answer, topic: h.topic, confidence: h.confidence, sources: h.sources, escalated: h.escalated, timestamp: h.created_date || new Date().toISOString() });
        }
      });
      if (mapped.length === 0) {
        mapped.push({ id: "welcome", type: "agent", text: "Hi! I'm your HR Virtual Agent. Ask me anything about leave, benefits, payroll, or company policies.", timestamp: new Date().toISOString() });
      }
      setMessages(mapped);
    } catch (err) {
      console.warn("Failed to load chat history:", err);
      setMessages([{ id: "welcome", type: "agent", text: "Hi! I'm your HR Virtual Agent. Ask me anything about leave, benefits, payroll, or company policies.", timestamp: new Date().toISOString() }]);
    } finally {
      setHistoryLoading(false);
    }
  };

  const loadTickets = async () => {
    const email = await getEmail();
    if (!email) return;
    try {
      const response = await fetch(`${BASE_URL}/api/entities/TicketRequest`, {
        method: "GET",
        headers: getAuthHeaders(email),
      });
      if (!response.ok) return;
      const data = await response.json();
      const list = Array.isArray(data) ? data : (data.data || data.items || data.results || []);
      setTickets(list);
    } catch (err) {
      console.warn("Failed to load tickets:", err);
    }
  };

  const callAgent = async (text: string, escalate: boolean): Promise<any> => {
    const email = await getEmail();
    if (!email) throw new Error("Not authenticated");
    const response = await fetch(`${BASE_URL}/api/hr-virtual-agent/message`, {
      method: "POST",
      headers: getAuthHeaders(email),
      body: JSON.stringify({ message: text, escalate }),
    });
    if (!response.ok) throw new Error("Failed to send message");
    return response.json();
  };

  const sendQuick = async (text: string) => {
    if (loading) return;
    setLoading(true);
    const userMsg: ChatMessage = { id: `user-${Date.now()}`, type: "user", text, timestamp: new Date().toISOString() };
    setMessages((prev) => [...prev, userMsg]);
    try {
      const reply = await callAgent(text, false);
      const agentMsg: ChatMessage = {
        id: `agent-${Date.now()}`, type: "agent",
        text: reply.answer || "Sorry, I couldn't process that.",
        topic: reply.topic, confidence: reply.confidence,
        sources: reply.sources, escalated: reply.escalated,
        ticket: reply.ticket, timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, agentMsg]);
      if (reply.escalated) loadTickets();
    } catch (err) {
      setMessages((prev) => [...prev, { id: `err-${Date.now()}`, type: "agent", text: "Sorry, I couldn't process your request. Please try again.", timestamp: new Date().toISOString() }]);
    } finally {
      setLoading(false);
      setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
    }
  };

  const sendMessage = async () => {
    if (!input.trim() || loading) return;
    const text = input.trim();
    setInput("");
    await sendQuick(text);
  };

  const formatTime = (iso: string) => {
    try { return new Date(iso).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }); }
    catch { return ""; }
  };

  const handleRaiseLeave = async () => {
    const email = await getEmail();
    if (!email) return;
    const start = parseDateInput(leaveStart);
    const end = parseDateInput(leaveEnd);
    if (!start || !end) {
      setActionMessage({ type: "error", text: "Please enter valid dates in dd-mm-yyyy format." });
      return;
    }
    setLeaveSubmitting(true);
    setActionMessage(null);
    try {
      await api.createLeaveRequest(email, {
        leave_type: leaveType,
        start_date: start,
        end_date: end,
        reason: leaveReason,
        employee_email: email,
      });
      setActionMessage({ type: "success", text: "Leave request submitted successfully." });
      setLeaveStart("");
      setLeaveEnd("");
      setLeaveReason("");
    } catch (err) {
      setActionMessage({ type: "error", text: "Failed to submit leave request. Please try again." });
    } finally {
      setLeaveSubmitting(false);
    }
  };

  const handleUpdateProfile = async () => {
    const email = await getEmail();
    if (!email) return;

    const payload: Record<string, unknown> = {};
    if (phone.trim()) payload.phone = phone.trim();
    if (personalEmail.trim()) payload.personal_email = personalEmail.trim();
    if (address.trim()) payload.address = address.trim();
    if (emergencyContact.trim()) payload.emergency_contact = emergencyContact.trim();

    if (Object.keys(payload).length === 0) {
      setActionMessage({ type: "error", text: "Please fill in at least one field to update." });
      return;
    }

    setProfileSubmitting(true);
    setActionMessage(null);
    try {
      const profile = await api.getMyProfile(email);
      if (!profile?.id) throw new Error("Profile not found");
      await api.updateEmployeeProfile(email, profile.id, payload);
      setActionMessage({ type: "success", text: "Personal info updated successfully." });
      setPhone("");
      setPersonalEmail("");
      setAddress("");
      setEmergencyContact("");
    } catch (err) {
      setActionMessage({ type: "error", text: "Failed to update personal info. Please try again." });
    } finally {
      setProfileSubmitting(false);
    }
  };

  const handleEnrollBenefit = async () => {
    const email = await getEmail();
    if (!email) return;
    if (!benefitPlan.trim()) {
      setActionMessage({ type: "error", text: "Please enter a benefit plan name." });
      return;
    }
    setBenefitSubmitting(true);
    setActionMessage(null);
    try {
      await api.createBenefitEnrollment(email, {
        plan_name: benefitPlan.trim(),
        relationship: benefitRelationship,
        employee_email: email,
      });
      setActionMessage({ type: "success", text: "Benefit enrollment submitted successfully." });
      setBenefitPlan("");
    } catch (err) {
      setActionMessage({ type: "error", text: "Failed to submit benefit enrollment. Please try again." });
    } finally {
      setBenefitSubmitting(false);
    }
  };

  const toggleSection = (section: "leave" | "profile" | "benefits") => {
    setExpandedSection((prev) => (prev === section ? null : section));
  };

  const renderMessage = ({ item }: { item: ChatMessage }) => {
    const isUser = item.type === "user";
    const topicColor = item.topic ? (TOPIC_COLORS[item.topic] || HR_ACCENT) : HR_ACCENT;
    const topicIcon = item.topic ? (TOPIC_ICONS[item.topic] || "robot") : "robot";

    return (
      <View style={[styles.msgRow, isUser ? styles.msgRowUser : styles.msgRowAgent]}>
        {!isUser && (
          <View style={[styles.agentAvatar, { backgroundColor: HR_ACCENT, borderColor: C.agentAvatarBorder }]}>
            <MaterialCommunityIcons name="robot" size={18} color="#FFFFFF" />
          </View>
        )}
        <View style={[styles.bubble, isUser ? styles.bubbleUser : [styles.bubbleAgent, { backgroundColor: C.bubbleAgentBg, borderColor: C.bubbleAgentBorder }]]}>
          {isUser ? (
            <LinearGradient colors={["#0343a8", "#012052"]} style={styles.bubbleGradient}>
              <Text style={[styles.bubbleTextUser, { color: "#FFFFFF" }]}>{item.text}</Text>
              <Text style={[styles.bubbleTime, { color: "rgba(255,255,255,0.4)" }]}>{formatTime(item.timestamp)}</Text>
            </LinearGradient>
          ) : (
            <View style={styles.bubbleAgentInner}>
              {item.topic && (
                <View style={[styles.topicBadge, { backgroundColor: `${topicColor}22`, borderColor: `${topicColor}55` }]}>
                  <MaterialCommunityIcons name={topicIcon as any} size={11} color={topicColor} />
                  <Text style={[styles.topicText, { color: topicColor }]}>{item.topic.toUpperCase()}</Text>
                </View>
              )}
              <Text style={[styles.bubbleTextAgent, { color: C.textPrimary }]}>{item.text}</Text>
              {item.sources && item.sources.length > 0 && (
                <View style={styles.sourcesRow}>
                  <MaterialCommunityIcons name="database-outline" size={11} color={C.textSecondary} />
                  <Text style={[styles.sourcesText, { color: C.textSecondary }]}>{item.sources.join(", ")}</Text>
                </View>
              )}
              {item.confidence !== undefined && (
                <View style={styles.confidenceRow}>
                  <View style={[styles.confidenceBar, { backgroundColor: C.confidenceBarBg }]}>
                    <View style={[styles.confidenceFill, { width: `${Math.round(item.confidence * 100)}%` as any, backgroundColor: item.confidence > 0.7 ? "#00C853" : "#FF6F00" }]} />
                  </View>
                  <Text style={[styles.confidenceText, { color: C.textSecondary }]}>{Math.round(item.confidence * 100)}% confident</Text>
                </View>
              )}
              {item.escalated && (
                <View style={[styles.escalatedBadge, { backgroundColor: C.escalatedBadgeBg, borderColor: C.escalatedBadgeBorder }]}>
                  <MaterialCommunityIcons name="ticket-outline" size={12} color="#FF6F00" />
                  <Text style={[styles.escalatedText, { color: "#FF6F00" }]}>Escalated to HR • ticket created</Text>
                </View>
              )}
              <Text style={[styles.bubbleTime, { color: C.bubbleTimeAgent }]}>{formatTime(item.timestamp)}</Text>
            </View>
          )}
        </View>
        {isUser && (
          <View style={[styles.userAvatar, { backgroundColor: C.userAvatarBg, borderColor: C.userAvatarBorder }]}>
            <Text style={[styles.userAvatarText, { color: C.userAvatarText }]}>{user?.avatar || "U"}</Text>
          </View>
        )}
      </View>
    );
  };

  const renderTicket = ({ item }: { item: TicketItem }) => (
    <View style={[styles.ticketCard, { backgroundColor: C.cardBg, borderColor: C.cardBorder }]}>
      <View style={styles.ticketHeader}>
        <Text style={[styles.ticketCode, { color: HR_ACCENT }]}>{item.ticket_code || `TKT-${item.id?.slice(0, 6)}`}</Text>
        <View style={[styles.priorityBadge, { borderColor: priorityColor(item.priority) }]}>
          <Text style={[styles.priorityText, { color: priorityColor(item.priority) }]}>{(item.priority || "low").toUpperCase()}</Text>
        </View>
      </View>
      <Text style={[styles.ticketSubject, { color: C.textPrimary }]}>{item.subject}</Text>
      <Text style={[styles.ticketCategory, { color: C.textSecondary }]}>{item.category}</Text>
      <View style={styles.ticketFooter}>
        <View style={styles.statusBadge}>
          <View style={[styles.statusDot, { backgroundColor: item.status === "open" ? "#FF6F00" : "#00C853" }]} />
          <Text style={[styles.statusText, { color: C.textSecondary }]}>{(item.status || "open").toUpperCase()}</Text>
        </View>
        <Text style={[styles.ticketDate, { color: C.textSecondary }]}>{item.created_date ? new Date(item.created_date).toLocaleDateString() : ""}</Text>
      </View>
    </View>
  );

  const renderActionsTab = () => (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={Platform.OS === "ios" ? 20 : 0}
    >
      <ScrollView contentContainerStyle={styles.actionsList} keyboardShouldPersistTaps="handled">
        {actionMessage && (
          <View
            style={[
              styles.actionMessageBanner,
              actionMessage.type === "success"
                ? [styles.actionMessageSuccess, { backgroundColor: C.actionMessageSuccessBg, borderColor: C.actionMessageSuccessBorder }]
                : [styles.actionMessageError, { backgroundColor: C.actionMessageErrorBg, borderColor: C.actionMessageErrorBorder }],
            ]}
          >
            <MaterialCommunityIcons
              name={actionMessage.type === "success" ? "check-circle-outline" : "alert-circle-outline"}
              size={16}
              color={actionMessage.type === "success" ? "#00C853" : "#F44336"}
            />
            <Text
              style={[
                styles.actionMessageText,
                { color: actionMessage.type === "success" ? "#00C853" : "#F44336" },
              ]}
            >
              {actionMessage.text}
            </Text>
            <TouchableOpacity onPress={() => setActionMessage(null)}>
              <MaterialCommunityIcons name="close" size={16} color={C.textSecondary} />
            </TouchableOpacity>
          </View>
        )}

        <ActionCard
          C={C}
          icon="beach"
          title="Leave Request"
          subtitle="Raise a new PTO / leave request"
          expanded={expandedSection === "leave"}
          onToggle={() => toggleSection("leave")}
        >
          <Text style={[styles.fieldLabel, { color: C.textSecondary }]}>Leave Type</Text>
          <Dropdown
            C={C}
            value={leaveType}
            options={LEAVE_TYPE_OPTIONS}
            placeholder="Select leave type"
            onSelect={setLeaveType}
          />

          <View style={styles.fieldRow}>
            <View style={styles.fieldHalf}>
              <Text style={[styles.fieldLabel, { color: C.textSecondary }]}>Start Date</Text>
              <TextInput
                style={[styles.fieldInput, { backgroundColor: C.fieldInputBg, borderColor: C.fieldInputBorder, color: C.textPrimary }]}
                placeholder="dd-mm-yyyy"
                placeholderTextColor={C.placeholderStrong}
                value={leaveStart}
                onChangeText={setLeaveStart}
                maxLength={10}
              />
            </View>
            <View style={styles.fieldHalf}>
              <Text style={[styles.fieldLabel, { color: C.textSecondary }]}>End Date</Text>
              <TextInput
                style={[styles.fieldInput, { backgroundColor: C.fieldInputBg, borderColor: C.fieldInputBorder, color: C.textPrimary }]}
                placeholder="dd-mm-yyyy"
                placeholderTextColor={C.placeholderStrong}
                value={leaveEnd}
                onChangeText={setLeaveEnd}
                maxLength={10}
              />
            </View>
          </View>

          <Text style={[styles.fieldLabel, { color: C.textSecondary }]}>Reason</Text>
          <TextInput
            style={[styles.fieldInput, styles.fieldInputMultiline, { backgroundColor: C.fieldInputBg, borderColor: C.fieldInputBorder, color: C.textPrimary }]}
            placeholder="Reason for leave"
            placeholderTextColor={C.placeholderStrong}
            value={leaveReason}
            onChangeText={setLeaveReason}
            multiline
          />

          <TouchableOpacity
            style={[styles.primaryButton, { backgroundColor: HR_ACCENT }, leaveSubmitting && styles.primaryButtonDisabled]}
            onPress={handleRaiseLeave}
            disabled={leaveSubmitting}
          >
            {leaveSubmitting ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Text style={[styles.primaryButtonText, { color: C.primaryButtonText }]}>Raise Leave Request</Text>
            )}
          </TouchableOpacity>
        </ActionCard>

        <ActionCard
          C={C}
          icon="account-edit-outline"
          title="Personal Info"
          subtitle="Update your contact and emergency details"
          expanded={expandedSection === "profile"}
          onToggle={() => toggleSection("profile")}
        >
          <Text style={[styles.fieldLabel, { color: C.textSecondary }]}>Phone</Text>
          <TextInput
            style={[styles.fieldInput, { backgroundColor: C.fieldInputBg, borderColor: C.fieldInputBorder, color: C.textPrimary }]}
            placeholder="Phone number"
            placeholderTextColor={C.placeholderStrong}
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
          />

          <Text style={[styles.fieldLabel, { color: C.textSecondary }]}>Personal Email</Text>
          <TextInput
            style={[styles.fieldInput, { backgroundColor: C.fieldInputBg, borderColor: C.fieldInputBorder, color: C.textPrimary }]}
            placeholder="Personal email"
            placeholderTextColor={C.placeholderStrong}
            value={personalEmail}
            onChangeText={setPersonalEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <Text style={[styles.fieldLabel, { color: C.textSecondary }]}>Address</Text>
          <TextInput
            style={[styles.fieldInput, { backgroundColor: C.fieldInputBg, borderColor: C.fieldInputBorder, color: C.textPrimary }]}
            placeholder="Address"
            placeholderTextColor={C.placeholderStrong}
            value={address}
            onChangeText={setAddress}
          />

          <Text style={[styles.fieldLabel, { color: C.textSecondary }]}>Emergency Contact</Text>
          <TextInput
            style={[styles.fieldInput, { backgroundColor: C.fieldInputBg, borderColor: C.fieldInputBorder, color: C.textPrimary }]}
            placeholder="Emergency contact number"
            placeholderTextColor={C.placeholderStrong}
            value={emergencyContact}
            onChangeText={setEmergencyContact}
            keyboardType="phone-pad"
          />

          <TouchableOpacity
            style={[styles.primaryButton, { backgroundColor: HR_ACCENT }, profileSubmitting && styles.primaryButtonDisabled]}
            onPress={handleUpdateProfile}
            disabled={profileSubmitting}
          >
            {profileSubmitting ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Text style={[styles.primaryButtonText, { color: C.primaryButtonText }]}>Update Personal Info</Text>
            )}
          </TouchableOpacity>
        </ActionCard>

        <ActionCard
          C={C}
          icon="heart-outline"
          title="Benefit Enrollment"
          subtitle="Enroll yourself or a dependent in a benefit plan"
          expanded={expandedSection === "benefits"}
          onToggle={() => toggleSection("benefits")}
        >
          <Text style={[styles.fieldLabel, { color: C.textSecondary }]}>Benefit Plan Name</Text>
          <TextInput
            style={[styles.fieldInput, { backgroundColor: C.fieldInputBg, borderColor: C.fieldInputBorder, color: C.textPrimary }]}
            placeholder="e.g. Health Insurance Plan A"
            placeholderTextColor={C.placeholderStrong}
            value={benefitPlan}
            onChangeText={setBenefitPlan}
          />

          <Text style={[styles.fieldLabel, { color: C.textSecondary }]}>Relationship</Text>
          <Dropdown
            C={C}
            value={benefitRelationship}
            options={RELATIONSHIP_OPTIONS}
            placeholder="Select relationship"
            onSelect={setBenefitRelationship}
          />

          <TouchableOpacity
            style={[styles.primaryButton, { backgroundColor: HR_ACCENT }, benefitSubmitting && styles.primaryButtonDisabled]}
            onPress={handleEnrollBenefit}
            disabled={benefitSubmitting}
          >
            {benefitSubmitting ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Text style={[styles.primaryButtonText, { color: C.primaryButtonText }]}>Submit Enrollment</Text>
            )}
          </TouchableOpacity>
        </ActionCard>
      </ScrollView>
    </KeyboardAvoidingView>
  );

  return (
    <View style={[styles.container, { backgroundColor: C.bg }]}>
      <LinearGradient colors={C.gradient as any} style={StyleSheet.absoluteFillObject} />
      <AnimatedOrb style={[styles.orb1, { backgroundColor: C.orb1 }]} />
      <AnimatedOrb style={[styles.orb2, { backgroundColor: C.orb2 }]} />

      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => navigation.dispatch(DrawerActions.openDrawer())}>
          <MaterialCommunityIcons name="menu" size={26} color={C.menuIconColor} />
        </TouchableOpacity>
        <View style={styles.topBarCenter}>
          <View style={[styles.agentIconLarge, { backgroundColor: HR_ACCENT, borderColor: C.agentIconBorder }]}>
            <MaterialCommunityIcons name="robot" size={20} color="#FFFFFF" />
          </View>
          <View>
            <Text style={[styles.topTitle, { color: C.textPrimary }]}>HR Virtual Agent</Text>
            <Text style={[styles.topSubtitle, { color: C.textSecondary }]}>AI-powered HR assistant</Text>
          </View>
        </View>
        <View style={styles.onlineBadge}>
          <View style={[styles.onlineDot, { backgroundColor: "#00C853" }]} />
          <Text style={[styles.onlineText, { color: "#00C853" }]}>Online</Text>
        </View>
      </View>

      <View style={[styles.tabRow, { backgroundColor: C.tabRowBg, borderColor: C.tabRowBorder }]}>
        <TouchableOpacity style={[styles.tab, activeTab === "chat" && [styles.tabActive, { backgroundColor: HR_ACCENT }]]} onPress={() => setActiveTab("chat")}>
          <MaterialCommunityIcons name="chat-outline" size={16} color={activeTab === "chat" ? "#FFFFFF" : C.textSecondary} />
          <Text style={[styles.tabText, { color: C.textSecondary }, activeTab === "chat" && { color: "#FFFFFF" }]}>Chat</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.tab, activeTab === "tickets" && [styles.tabActive, { backgroundColor: HR_ACCENT }]]} onPress={() => setActiveTab("tickets")}>
          <MaterialCommunityIcons name="ticket-outline" size={16} color={activeTab === "tickets" ? "#FFFFFF" : C.textSecondary} />
          <Text style={[styles.tabText, { color: C.textSecondary }, activeTab === "tickets" && { color: "#FFFFFF" }]}>
            Tickets {tickets.length > 0 ? `(${tickets.length})` : ""}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.tab, activeTab === "actions" && [styles.tabActive, { backgroundColor: HR_ACCENT }]]} onPress={() => setActiveTab("actions")}>
          <MaterialCommunityIcons name="lightning-bolt-outline" size={16} color={activeTab === "actions" ? "#FFFFFF" : C.textSecondary} />
          <Text style={[styles.tabText, { color: C.textSecondary }, activeTab === "actions" && { color: "#FFFFFF" }]}>Actions</Text>
        </TouchableOpacity>
      </View>

      {activeTab === "chat" ? (
        <View style={{ flex: 1 }}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.suggestionsRow}>
            {QUICK_SUGGESTIONS.map((s) => (
              <TouchableOpacity key={s} style={[styles.suggestion, { backgroundColor: C.suggestionBg, borderColor: C.suggestionBorder }]} onPress={() => sendQuick(s)}>
                <MaterialCommunityIcons name="lightning-bolt" size={11} color={C.suggestionText} />
                <Text style={[styles.suggestionText, { color: C.suggestionText }]}>{s}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <View style={styles.messagesArea}>
            {historyLoading ? (
              <View style={styles.loadingCenter}>
                <ActivityIndicator size="large" color={HR_ACCENT} />
                <Text style={[styles.loadingText, { color: C.textSecondary }]}>Loading conversation...</Text>
              </View>
            ) : (
              <FlatList
                ref={flatListRef}
                data={messages}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.messagesList}
                renderItem={renderMessage}
                onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: false })}
                ListEmptyComponent={
                  <View style={styles.emptyChat}>
                    <MaterialCommunityIcons name="robot-outline" size={56} color={HR_ACCENT} />
                    <Text style={[styles.emptyChatText, { color: C.textSecondary }]}>Ask me anything about HR policies, leave, payroll, or benefits!</Text>
                  </View>
                }
              />
            )}

            {loading && (
              <View style={styles.typingRow}>
                <View style={[styles.agentAvatar, { backgroundColor: HR_ACCENT, borderColor: C.agentAvatarBorder }]}>
                  <MaterialCommunityIcons name="robot" size={18} color="#FFFFFF" />
                </View>
                <View style={[styles.typingBubble, { backgroundColor: C.bubbleAgentBg, borderColor: C.bubbleAgentBorder }]}>
                  <View style={styles.typingDots}>
                    <View style={[styles.dot, { backgroundColor: HR_ACCENT, opacity: 0.4 }]} />
                    <View style={[styles.dot, { backgroundColor: HR_ACCENT, opacity: 0.7 }]} />
                    <View style={[styles.dot, { backgroundColor: HR_ACCENT }]} />
                  </View>
                </View>
              </View>
            )}
          </View>

          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : undefined}
            keyboardVerticalOffset={Platform.OS === "ios" ? 20 : 0}
          >
            <TouchableOpacity
              style={[
                styles.escalateToggle,
                { backgroundColor: C.escalateBg, borderColor: C.escalateBorder },
                escalateNext && [styles.escalateToggleActive, { backgroundColor: C.escalateToggleActiveBg, borderColor: C.escalateToggleActiveBorder }]
              ]}
              onPress={() => setEscalateNext(!escalateNext)}
            >
              <MaterialCommunityIcons name="ticket-outline" size={14} color={escalateNext ? "#FFFFFF" : C.textSecondary} />
              <Text style={[styles.escalateText, { color: C.textSecondary }, escalateNext && { color: "#FFFFFF" }]}>
                {escalateNext ? "Will escalate to HR" : "Escalate to HR"}
              </Text>
            </TouchableOpacity>

            <View style={[styles.inputBar, { backgroundColor: C.inputBarBg, borderTopColor: C.inputBarBorder }]}>
              <View style={[styles.inputPill, { backgroundColor: C.inputPillBg, borderColor: C.inputPillBorder }]}>
                <TextInput
                  style={[styles.input, { color: C.textPrimary }]}
                  placeholder="Ask anything about HR..."
                  placeholderTextColor={C.placeholder}
                  value={input}
                  onChangeText={setInput}
                  multiline
                  maxLength={500}
                />
              </View>
              <TouchableOpacity
                style={[styles.sendBtn, (!input.trim() || loading) && styles.sendBtnDisabled]}
                onPress={sendMessage}
                disabled={!input.trim() || loading}
              >
                <LinearGradient colors={["#0343a8", "#012052"]} style={styles.sendGradient}>
                  <MaterialCommunityIcons name="send" size={20} color="#FFFFFF" />
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </KeyboardAvoidingView>
        </View>
      ) : activeTab === "tickets" ? (
        <FlatList
          data={tickets}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.ticketsList}
          renderItem={renderTicket}
          ListEmptyComponent={
            <View style={styles.emptyTickets}>
              <MaterialCommunityIcons name="ticket-outline" size={56} color={HR_ACCENT} />
              <Text style={[styles.emptyTicketsText, { color: C.textPrimary }]}>No escalated tickets yet</Text>
              <Text style={[styles.emptyTicketsSubtext, { color: C.textSecondary }]}>When you escalate a query to HR, tickets will appear here</Text>
            </View>
          }
        />
      ) : (
        renderActionsTab()
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  orb1: { position: "absolute", width: 280, height: 280, borderRadius: 999, top: -80, right: -60 },
  orb2: { position: "absolute", width: 200, height: 200, borderRadius: 999, bottom: 120, left: -60 },
  topBar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, paddingTop: 20, paddingBottom: 12, zIndex: 2 },
  topBarCenter: { flexDirection: "row", alignItems: "center", gap: 10 },
  agentIconLarge: { width: 38, height: 38, borderRadius: 19, alignItems: "center", justifyContent: "center", borderWidth: 1.5 },
  topTitle: { fontSize: 16, fontWeight: "700" },
  topSubtitle: { fontSize: 11 },
  onlineBadge: { flexDirection: "row", alignItems: "center", gap: 5 },
  onlineDot: { width: 7, height: 7, borderRadius: 4 },
  onlineText: { fontSize: 11, fontWeight: "600" },
  tabRow: { flexDirection: "row", marginHorizontal: 16, marginBottom: 8, borderRadius: 12, borderWidth: 1, padding: 4, zIndex: 2 },
  tab: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", paddingVertical: 8, borderRadius: 10, gap: 6 },
  tabActive: {},
  tabText: { fontSize: 12, fontWeight: "600" },
  tabTextActive: {},
  suggestionsRow: { paddingHorizontal: 12, paddingBottom: 8, maxHeight: 48 },
  suggestion: { flexDirection: "row", alignItems: "center", gap: 5, borderWidth: 1, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8, marginRight: 8 },
  suggestionText: { fontSize: 12, fontWeight: "500" },
  messagesList: { paddingHorizontal: 12, paddingVertical: 8, paddingBottom: 16 },
  msgRow: { flexDirection: "row", marginBottom: 12, alignItems: "flex-end" },
  msgRowUser: { justifyContent: "flex-end" },
  msgRowAgent: { justifyContent: "flex-start" },
  agentAvatar: { width: 32, height: 32, borderRadius: 16, alignItems: "center", justifyContent: "center", marginRight: 8, borderWidth: 1 },
  userAvatar: { width: 32, height: 32, borderRadius: 16, alignItems: "center", justifyContent: "center", marginLeft: 8, borderWidth: 1 },
  userAvatarText: { fontWeight: "700", fontSize: 12 },
  bubble: { maxWidth: "75%" },
  bubbleUser: { borderRadius: 18, overflow: "hidden" },
  bubbleAgent: { borderRadius: 18, borderWidth: 1 },
  bubbleGradient: { padding: 12 },
  bubbleAgentInner: { padding: 12 },
  bubbleTextUser: { fontSize: 14, fontWeight: "500", lineHeight: 20 },
  bubbleTextAgent: { fontSize: 14, lineHeight: 20, marginTop: 4 },
  bubbleTime: { fontSize: 10, marginTop: 4, textAlign: "right" },
  topicBadge: { flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8, borderWidth: 1, alignSelf: "flex-start", marginBottom: 4 },
  topicText: { fontSize: 10, fontWeight: "700" },
  sourcesRow: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 6 },
  sourcesText: { fontSize: 10, flex: 1 },
  confidenceRow: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 6 },
  confidenceBar: { flex: 1, height: 3, borderRadius: 2, overflow: "hidden" },
  confidenceFill: { height: 3, borderRadius: 2 },
  confidenceText: { fontSize: 10 },
  escalatedBadge: { flexDirection: "row", alignItems: "center", gap: 4, borderWidth: 1, padding: 6, borderRadius: 8, marginTop: 6 },
  escalatedText: { fontSize: 11, fontWeight: "600" },
  typingRow: { flexDirection: "row", alignItems: "center", paddingHorizontal: 12, marginBottom: 8 },
  typingBubble: { borderRadius: 18, borderWidth: 1, padding: 12, marginLeft: 8 },
  typingDots: { flexDirection: "row", gap: 4 },
  dot: { width: 7, height: 7, borderRadius: 4 },
  escalateToggle: { flexDirection: "row", alignItems: "center", gap: 6, marginHorizontal: 16, marginBottom: 6, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10, borderWidth: 1, alignSelf: "flex-start" },
  escalateToggleActive: {},
  escalateText: { fontSize: 12, fontWeight: "500" },
  messagesArea: { flex: 1 },
  inputBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingTop: 8,
    paddingBottom: Platform.OS === "ios" ? 20 : 14,
    gap: 10,
    borderTopWidth: 1,
  },
  inputPill: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 26,
    borderWidth: 1,
    paddingHorizontal: 18,
    height: 52,
  },
  input: { flex: 1, fontSize: 15, paddingVertical: 0 },
  sendBtn: { borderRadius: 25, overflow: "hidden" },
  sendBtnDisabled: { opacity: 0.4 },
  sendGradient: { width: 50, height: 50, alignItems: "center", justifyContent: "center", borderRadius: 25 },
  loadingCenter: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12 },
  loadingText: { fontSize: 14 },
  emptyChat: { alignItems: "center", paddingTop: 60, paddingHorizontal: 32, gap: 12 },
  emptyChatText: { fontSize: 14, textAlign: "center", lineHeight: 22 },
  ticketsList: { paddingHorizontal: 16, paddingVertical: 8, paddingBottom: 80 },
  ticketCard: { borderRadius: 16, borderWidth: 1, padding: 14, marginBottom: 10 },
  ticketHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 6 },
  ticketCode: { fontSize: 12, fontWeight: "700" },
  priorityBadge: { borderWidth: 1, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 2 },
  priorityText: { fontSize: 10, fontWeight: "700" },
  ticketSubject: { fontSize: 14, fontWeight: "600", marginBottom: 4 },
  ticketCategory: { fontSize: 12, marginBottom: 8 },
  ticketFooter: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  statusBadge: { flexDirection: "row", alignItems: "center", gap: 5 },
  statusDot: { width: 6, height: 6, borderRadius: 3 },
  statusText: { fontSize: 11, fontWeight: "600" },
  ticketDate: { fontSize: 11 },
  emptyTickets: { alignItems: "center", paddingTop: 80, gap: 10, paddingHorizontal: 32 },
  emptyTicketsText: { fontSize: 16, fontWeight: "600" },
  emptyTicketsSubtext: { fontSize: 13, textAlign: "center", lineHeight: 20 },

  actionsList: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 40 },
  actionMessageBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    marginBottom: 14,
  },
  actionMessageSuccess: {},
  actionMessageError: {},
  actionMessageText: { flex: 1, fontSize: 13, fontWeight: "600" },
  actionCard: {
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 12,
    overflow: "hidden",
  },
  actionCardHeader: { flexDirection: "row", alignItems: "center", gap: 12, padding: 14 },
  actionCardIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  actionCardTitle: { fontSize: 14, fontWeight: "700" },
  actionCardSubtitle: { fontSize: 11, marginTop: 2 },
  actionCardBody: { paddingHorizontal: 14, paddingBottom: 16, paddingTop: 4 },
  fieldLabel: { fontSize: 12, fontWeight: "600", marginBottom: 6, marginTop: 10 },
  fieldRow: { flexDirection: "row", gap: 10 },
  fieldHalf: { flex: 1 },
  fieldInput: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
  },
  fieldInputMultiline: { minHeight: 80, textAlignVertical: "top" },
  fieldDropdown: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  dropdownValueText: { fontSize: 14 },
  dropdownPlaceholderText: { fontSize: 14 },
  modalOverlay: { flex: 1, justifyContent: "center", padding: 32 },
  dropdownModal: {
    borderRadius: 16,
    borderWidth: 1,
    paddingVertical: 6,
  },
  dropdownOption: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 18,
    paddingVertical: 14,
  },
  dropdownOptionText: { fontSize: 15 },
  primaryButton: {
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: "center",
    marginTop: 16,
  },
  primaryButtonDisabled: { opacity: 0.6 },
  primaryButtonText: { fontSize: 14, fontWeight: "700" },
});

export default HRAgentScreen;