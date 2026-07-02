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

const ACCENT = "#910412";
const BASE_URL = "https://hrms-backend-biit.onrender.com";

const TOPIC_COLORS: Record<string, string> = {
  pto: "#910412",
  benefits: "#7B1FA2",
  payroll: "#1565C0",
  general: "#00796B",
  leave: "#910412",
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
}: {
  value: string;
  options: DropdownOption[];
  placeholder: string;
  onSelect: (v: string) => void;
}) => {
  const [open, setOpen] = useState(false);
  const selected = options.find((o) => o.value === value);
  return (
    <>
      <TouchableOpacity style={styles.fieldDropdown} onPress={() => setOpen(true)}>
        <Text style={selected ? styles.dropdownValueText : styles.dropdownPlaceholderText}>
          {selected ? selected.label : placeholder}
        </Text>
        <MaterialCommunityIcons name="chevron-down" size={18} color="#A0A0A0" />
      </TouchableOpacity>
      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setOpen(false)}>
          <View style={styles.dropdownModal}>
            {options.map((opt) => (
              <TouchableOpacity
                key={opt.value}
                style={styles.dropdownOption}
                onPress={() => {
                  onSelect(opt.value);
                  setOpen(false);
                }}
              >
                <Text style={styles.dropdownOptionText}>{opt.label}</Text>
                {opt.value === value && <MaterialCommunityIcons name="check" size={16} color={ACCENT} />}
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
}: {
  icon: string;
  title: string;
  subtitle: string;
  expanded: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) => (
  <View style={styles.actionCard}>
    <TouchableOpacity style={styles.actionCardHeader} onPress={onToggle}>
      <View style={styles.actionCardIconWrap}>
        <MaterialCommunityIcons name={icon as any} size={20} color={ACCENT} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.actionCardTitle}>{title}</Text>
        <Text style={styles.actionCardSubtitle}>{subtitle}</Text>
      </View>
      <MaterialCommunityIcons name={expanded ? "chevron-up" : "chevron-down"} size={22} color="#A0A0A0" />
    </TouchableOpacity>
    {expanded && <View style={styles.actionCardBody}>{children}</View>}
  </View>
);

const AgentScreen = () => {
  const navigation = useNavigation<any>();
  const user = useSelector((state: RootState) => state.auth.user);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [tickets, setTickets] = useState<TicketItem[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"chat" | "tickets" | "actions">("chat");
  const [escalateNext, setEscalateNext] = useState(false);
  const flatListRef = useRef<FlatList>(null);

  // Actions tab state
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

  // ---- Actions tab handlers ----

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

  // ---- Renderers ----

  const renderMessage = ({ item }: { item: ChatMessage }) => {
    const isUser = item.type === "user";
    const topicColor = item.topic ? (TOPIC_COLORS[item.topic] || ACCENT) : ACCENT;
    const topicIcon = item.topic ? (TOPIC_ICONS[item.topic] || "robot") : "robot";

    return (
      <View style={[styles.msgRow, isUser ? styles.msgRowUser : styles.msgRowAgent]}>
        {!isUser && (
          <View style={styles.agentAvatar}>
            <MaterialCommunityIcons name="robot" size={18} color="#FFFFFF" />
          </View>
        )}
        <View style={[styles.bubble, isUser ? styles.bubbleUser : styles.bubbleAgent]}>
          {isUser ? (
            <LinearGradient colors={["#910412", "#3d0309"]} style={styles.bubbleGradient}>
              <Text style={styles.bubbleTextUser}>{item.text}</Text>
              <Text style={styles.bubbleTime}>{formatTime(item.timestamp)}</Text>
            </LinearGradient>
          ) : (
            <View style={styles.bubbleAgentInner}>
              {item.topic && (
                <View style={[styles.topicBadge, { backgroundColor: `${topicColor}22`, borderColor: `${topicColor}55` }]}>
                  <MaterialCommunityIcons name={topicIcon as any} size={11} color={topicColor} />
                  <Text style={[styles.topicText, { color: topicColor }]}>{item.topic.toUpperCase()}</Text>
                </View>
              )}
              <Text style={styles.bubbleTextAgent}>{item.text}</Text>
              {item.sources && item.sources.length > 0 && (
                <View style={styles.sourcesRow}>
                  <MaterialCommunityIcons name="database-outline" size={11} color="#A0A0A0" />
                  <Text style={styles.sourcesText}>{item.sources.join(", ")}</Text>
                </View>
              )}
              {item.confidence !== undefined && (
                <View style={styles.confidenceRow}>
                  <View style={styles.confidenceBar}>
                    <View style={[styles.confidenceFill, { width: `${Math.round(item.confidence * 100)}%` as any, backgroundColor: item.confidence > 0.7 ? "#00C853" : "#FF6F00" }]} />
                  </View>
                  <Text style={styles.confidenceText}>{Math.round(item.confidence * 100)}% confident</Text>
                </View>
              )}
              {item.escalated && (
                <View style={styles.escalatedBadge}>
                  <MaterialCommunityIcons name="ticket-outline" size={12} color="#FF6F00" />
                  <Text style={styles.escalatedText}>Escalated to HR ? ticket created</Text>
                </View>
              )}
              <Text style={[styles.bubbleTime, { color: "#555" }]}>{formatTime(item.timestamp)}</Text>
            </View>
          )}
        </View>
        {isUser && (
          <View style={styles.userAvatar}>
            <Text style={styles.userAvatarText}>{user?.avatar || "U"}</Text>
          </View>
        )}
      </View>
    );
  };

  const renderTicket = ({ item }: { item: TicketItem }) => (
    <View style={styles.ticketCard}>
      <View style={styles.ticketHeader}>
        <Text style={styles.ticketCode}>{item.ticket_code || `TKT-${item.id?.slice(0, 6)}`}</Text>
        <View style={[styles.priorityBadge, { borderColor: priorityColor(item.priority) }]}>
          <Text style={[styles.priorityText, { color: priorityColor(item.priority) }]}>{(item.priority || "low").toUpperCase()}</Text>
        </View>
      </View>
      <Text style={styles.ticketSubject}>{item.subject}</Text>
      <Text style={styles.ticketCategory}>{item.category}</Text>
      <View style={styles.ticketFooter}>
        <View style={styles.statusBadge}>
          <View style={[styles.statusDot, { backgroundColor: item.status === "open" ? "#FF6F00" : "#00C853" }]} />
          <Text style={styles.statusText}>{(item.status || "open").toUpperCase()}</Text>
        </View>
        <Text style={styles.ticketDate}>{item.created_date ? new Date(item.created_date).toLocaleDateString() : ""}</Text>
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
              actionMessage.type === "success" ? styles.actionMessageSuccess : styles.actionMessageError,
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
              <MaterialCommunityIcons name="close" size={16} color="#A0A0A0" />
            </TouchableOpacity>
          </View>
        )}

        <ActionCard
          icon="beach"
          title="Leave Request"
          subtitle="Raise a new PTO / leave request"
          expanded={expandedSection === "leave"}
          onToggle={() => toggleSection("leave")}
        >
          <Text style={styles.fieldLabel}>Leave Type</Text>
          <Dropdown
            value={leaveType}
            options={LEAVE_TYPE_OPTIONS}
            placeholder="Select leave type"
            onSelect={setLeaveType}
          />

          <View style={styles.fieldRow}>
            <View style={styles.fieldHalf}>
              <Text style={styles.fieldLabel}>Start Date</Text>
              <TextInput
                style={styles.fieldInput}
                placeholder="dd-mm-yyyy"
                placeholderTextColor="rgba(255,255,255,0.35)"
                value={leaveStart}
                onChangeText={setLeaveStart}
                maxLength={10}
              />
            </View>
            <View style={styles.fieldHalf}>
              <Text style={styles.fieldLabel}>End Date</Text>
              <TextInput
                style={styles.fieldInput}
                placeholder="dd-mm-yyyy"
                placeholderTextColor="rgba(255,255,255,0.35)"
                value={leaveEnd}
                onChangeText={setLeaveEnd}
                maxLength={10}
              />
            </View>
          </View>

          <Text style={styles.fieldLabel}>Reason</Text>
          <TextInput
            style={[styles.fieldInput, styles.fieldInputMultiline]}
            placeholder="Reason for leave"
            placeholderTextColor="rgba(255,255,255,0.35)"
            value={leaveReason}
            onChangeText={setLeaveReason}
            multiline
          />

          <TouchableOpacity
            style={[styles.primaryButton, leaveSubmitting && styles.primaryButtonDisabled]}
            onPress={handleRaiseLeave}
            disabled={leaveSubmitting}
          >
            {leaveSubmitting ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Text style={styles.primaryButtonText}>Raise Leave Request</Text>
            )}
          </TouchableOpacity>
        </ActionCard>

        <ActionCard
          icon="account-edit-outline"
          title="Personal Info"
          subtitle="Update your contact and emergency details"
          expanded={expandedSection === "profile"}
          onToggle={() => toggleSection("profile")}
        >
          <Text style={styles.fieldLabel}>Phone</Text>
          <TextInput
            style={styles.fieldInput}
            placeholder="Phone number"
            placeholderTextColor="rgba(255,255,255,0.35)"
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
          />

          <Text style={styles.fieldLabel}>Personal Email</Text>
          <TextInput
            style={styles.fieldInput}
            placeholder="Personal email"
            placeholderTextColor="rgba(255,255,255,0.35)"
            value={personalEmail}
            onChangeText={setPersonalEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <Text style={styles.fieldLabel}>Address</Text>
          <TextInput
            style={styles.fieldInput}
            placeholder="Address"
            placeholderTextColor="rgba(255,255,255,0.35)"
            value={address}
            onChangeText={setAddress}
          />

          <Text style={styles.fieldLabel}>Emergency Contact</Text>
          <TextInput
            style={styles.fieldInput}
            placeholder="Emergency contact number"
            placeholderTextColor="rgba(255,255,255,0.35)"
            value={emergencyContact}
            onChangeText={setEmergencyContact}
            keyboardType="phone-pad"
          />

          <TouchableOpacity
            style={[styles.primaryButton, profileSubmitting && styles.primaryButtonDisabled]}
            onPress={handleUpdateProfile}
            disabled={profileSubmitting}
          >
            {profileSubmitting ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Text style={styles.primaryButtonText}>Update Personal Info</Text>
            )}
          </TouchableOpacity>
        </ActionCard>

        <ActionCard
          icon="heart-outline"
          title="Benefit Enrollment"
          subtitle="Enroll yourself or a dependent in a benefit plan"
          expanded={expandedSection === "benefits"}
          onToggle={() => toggleSection("benefits")}
        >
          <Text style={styles.fieldLabel}>Benefit Plan Name</Text>
          <TextInput
            style={styles.fieldInput}
            placeholder="e.g. Health Insurance Plan A"
            placeholderTextColor="rgba(255,255,255,0.35)"
            value={benefitPlan}
            onChangeText={setBenefitPlan}
          />

          <Text style={styles.fieldLabel}>Relationship</Text>
          <Dropdown
            value={benefitRelationship}
            options={RELATIONSHIP_OPTIONS}
            placeholder="Select relationship"
            onSelect={setBenefitRelationship}
          />

          <TouchableOpacity
            style={[styles.primaryButton, benefitSubmitting && styles.primaryButtonDisabled]}
            onPress={handleEnrollBenefit}
            disabled={benefitSubmitting}
          >
            {benefitSubmitting ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Text style={styles.primaryButtonText}>Submit Enrollment</Text>
            )}
          </TouchableOpacity>
        </ActionCard>
      </ScrollView>
    </KeyboardAvoidingView>
  );

  return (
    <View style={styles.container}>
      <LinearGradient colors={["#000a1a", "#080f20", "#0D0D0D"]} style={StyleSheet.absoluteFillObject} />
      <AnimatedOrb style={styles.orb1} />
      <AnimatedOrb style={styles.orb2} />

      {/* Header */}
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => navigation.dispatch(DrawerActions.openDrawer())}>
          <MaterialCommunityIcons name="menu" size={26} color="#FFFFFF" />
        </TouchableOpacity>
        <View style={styles.topBarCenter}>
          <View style={styles.agentIconLarge}>
            <MaterialCommunityIcons name="robot" size={20} color="#FFFFFF" />
          </View>
          <View>
            <Text style={styles.topTitle}>HR Virtual Agent</Text>
            <Text style={styles.topSubtitle}>AI-powered HR assistant</Text>
          </View>
        </View>
        <View style={styles.onlineBadge}>
          <View style={styles.onlineDot} />
          <Text style={styles.onlineText}>Online</Text>
        </View>
      </View>

      {/* Tabs */}
      <View style={styles.tabRow}>
        <TouchableOpacity style={[styles.tab, activeTab === "chat" && styles.tabActive]} onPress={() => setActiveTab("chat")}>
          <MaterialCommunityIcons name="chat-outline" size={16} color={activeTab === "chat" ? "#FFFFFF" : "#A0A0A0"} />
          <Text style={[styles.tabText, activeTab === "chat" && styles.tabTextActive]}>Chat</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.tab, activeTab === "tickets" && styles.tabActive]} onPress={() => setActiveTab("tickets")}>
          <MaterialCommunityIcons name="ticket-outline" size={16} color={activeTab === "tickets" ? "#FFFFFF" : "#A0A0A0"} />
          <Text style={[styles.tabText, activeTab === "tickets" && styles.tabTextActive]}>
            Tickets {tickets.length > 0 ? `(${tickets.length})` : ""}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.tab, activeTab === "actions" && styles.tabActive]} onPress={() => setActiveTab("actions")}>
          <MaterialCommunityIcons name="lightning-bolt-outline" size={16} color={activeTab === "actions" ? "#FFFFFF" : "#A0A0A0"} />
          <Text style={[styles.tabText, activeTab === "actions" && styles.tabTextActive]}>Actions</Text>
        </TouchableOpacity>
      </View>

      {activeTab === "chat" ? (
        <View style={{ flex: 1 }}>

          {/* Quick Suggestions - always visible */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.suggestionsRow}>
            {QUICK_SUGGESTIONS.map((s) => (
              <TouchableOpacity key={s} style={styles.suggestion} onPress={() => sendQuick(s)}>
                <MaterialCommunityIcons name="lightning-bolt" size={11} color="#6ba3ff" />
                <Text style={styles.suggestionText}>{s}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <View style={styles.messagesArea}>
            {historyLoading ? (
              <View style={styles.loadingCenter}>
                <ActivityIndicator size="large" color={ACCENT} />
                <Text style={styles.loadingText}>Loading conversation...</Text>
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
                    <MaterialCommunityIcons name="robot-outline" size={56} color={ACCENT} />
                    <Text style={styles.emptyChatText}>Ask me anything about HR policies, leave, payroll, or benefits!</Text>
                  </View>
                }
              />
            )}

            {loading && (
              <View style={styles.typingRow}>
                <View style={styles.agentAvatar}>
                  <MaterialCommunityIcons name="robot" size={18} color="#FFFFFF" />
                </View>
                <View style={styles.typingBubble}>
                  <View style={styles.typingDots}>
                    <View style={[styles.dot, { opacity: 0.4 }]} />
                    <View style={[styles.dot, { opacity: 0.7 }]} />
                    <View style={styles.dot} />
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
              style={[styles.escalateToggle, escalateNext && styles.escalateToggleActive]}
              onPress={() => setEscalateNext(!escalateNext)}
            >
              <MaterialCommunityIcons name="ticket-outline" size={14} color={escalateNext ? "#FFFFFF" : "#A0A0A0"} />
              <Text style={[styles.escalateText, escalateNext && { color: "#FFFFFF" }]}>
                {escalateNext ? "Will escalate to HR" : "Escalate to HR"}
              </Text>
            </TouchableOpacity>

            <View style={styles.inputBar}>
              <View style={styles.inputPill}>
                <TextInput
                  style={styles.input}
                  placeholder="Ask anything about HR..."
                  placeholderTextColor="rgba(255,255,255,0.45)"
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
                <LinearGradient colors={["#910412", "#3d0309"]} style={styles.sendGradient}>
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
              <MaterialCommunityIcons name="ticket-outline" size={56} color={ACCENT} />
              <Text style={styles.emptyTicketsText}>No escalated tickets yet</Text>
              <Text style={styles.emptyTicketsSubtext}>When you escalate a query to HR, tickets will appear here</Text>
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
  container: { flex: 1, backgroundColor: "#0D0D0D" },
  orb1: { position: "absolute", width: 280, height: 280, borderRadius: 999, backgroundColor: "rgba(145,4,18, 0.2)", top: -80, right: -60 },
  orb2: { position: "absolute", width: 200, height: 200, borderRadius: 999, backgroundColor: "rgba(145,4,18, 0.12)", bottom: 120, left: -60 },
  topBar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, paddingTop: 20, paddingBottom: 12, zIndex: 2 },
  topBarCenter: { flexDirection: "row", alignItems: "center", gap: 10 },
  agentIconLarge: { width: 38, height: 38, borderRadius: 19, backgroundColor: ACCENT, alignItems: "center", justifyContent: "center", borderWidth: 1.5, borderColor: "rgba(255,255,255,0.3)" },
  topTitle: { fontSize: 16, fontWeight: "700", color: "#FFFFFF" },
  topSubtitle: { fontSize: 11, color: "rgba(255,255,255,0.45)" },
  onlineBadge: { flexDirection: "row", alignItems: "center", gap: 5 },
  onlineDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: "#00C853" },
  onlineText: { fontSize: 11, color: "#00C853", fontWeight: "600" },
  tabRow: { flexDirection: "row", marginHorizontal: 16, marginBottom: 8, backgroundColor: "rgba(255,255,255,0.05)", borderRadius: 12, borderWidth: 1, borderColor: "rgba(255,255,255,0.08)", padding: 4, zIndex: 2 },
  tab: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", paddingVertical: 8, borderRadius: 10, gap: 6 },
  tabActive: { backgroundColor: ACCENT },
  tabText: { fontSize: 12, fontWeight: "600", color: "#A0A0A0" },
  tabTextActive: { color: "#FFFFFF" },
  suggestionsRow: { paddingHorizontal: 12, paddingBottom: 8, maxHeight: 48 },
  suggestion: { flexDirection: "row", alignItems: "center", gap: 5, backgroundColor: "rgba(145,4,18,0.15)", borderWidth: 1, borderColor: "rgba(145,4,18,0.4)", borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8, marginRight: 8 },
  suggestionText: { color: "#6ba3ff", fontSize: 12, fontWeight: "500" },
  messagesList: { paddingHorizontal: 12, paddingVertical: 8, paddingBottom: 16 },
  msgRow: { flexDirection: "row", marginBottom: 12, alignItems: "flex-end" },
  msgRowUser: { justifyContent: "flex-end" },
  msgRowAgent: { justifyContent: "flex-start" },
  agentAvatar: { width: 32, height: 32, borderRadius: 16, backgroundColor: ACCENT, alignItems: "center", justifyContent: "center", marginRight: 8, borderWidth: 1, borderColor: "rgba(255,255,255,0.2)" },
  userAvatar: { width: 32, height: 32, borderRadius: 16, backgroundColor: "rgba(255,255,255,0.1)", alignItems: "center", justifyContent: "center", marginLeft: 8, borderWidth: 1, borderColor: "rgba(255,255,255,0.2)" },
  userAvatarText: { color: "#FFFFFF", fontWeight: "700", fontSize: 12 },
  bubble: { maxWidth: "75%" },
  bubbleUser: { borderRadius: 18, overflow: "hidden" },
  bubbleAgent: { backgroundColor: "rgba(255,255,255,0.06)", borderRadius: 18, borderWidth: 1, borderColor: "rgba(255,255,255,0.1)" },
  bubbleGradient: { padding: 12 },
  bubbleAgentInner: { padding: 12 },
  bubbleTextUser: { color: "#FFFFFF", fontSize: 14, fontWeight: "500", lineHeight: 20 },
  bubbleTextAgent: { color: "#FFFFFF", fontSize: 14, lineHeight: 20, marginTop: 4 },
  bubbleTime: { fontSize: 10, color: "rgba(255,255,255,0.4)", marginTop: 4, textAlign: "right" },
  topicBadge: { flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8, borderWidth: 1, alignSelf: "flex-start", marginBottom: 4 },
  topicText: { fontSize: 10, fontWeight: "700" },
  sourcesRow: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 6 },
  sourcesText: { fontSize: 10, color: "#A0A0A0", flex: 1 },
  confidenceRow: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 6 },
  confidenceBar: { flex: 1, height: 3, backgroundColor: "rgba(255,255,255,0.1)", borderRadius: 2, overflow: "hidden" },
  confidenceFill: { height: 3, borderRadius: 2 },
  confidenceText: { fontSize: 10, color: "#A0A0A0" },
  escalatedBadge: { flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: "rgba(255,111,0,0.1)", borderWidth: 1, borderColor: "rgba(255,111,0,0.3)", padding: 6, borderRadius: 8, marginTop: 6 },
  escalatedText: { fontSize: 11, color: "#FF6F00", fontWeight: "600" },
  typingRow: { flexDirection: "row", alignItems: "center", paddingHorizontal: 12, marginBottom: 8 },
  typingBubble: { backgroundColor: "rgba(255,255,255,0.06)", borderRadius: 18, borderWidth: 1, borderColor: "rgba(255,255,255,0.1)", padding: 12, marginLeft: 8 },
  typingDots: { flexDirection: "row", gap: 4 },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: ACCENT },
  escalateToggle: { flexDirection: "row", alignItems: "center", gap: 6, marginHorizontal: 16, marginBottom: 6, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10, borderWidth: 1, borderColor: "rgba(255,255,255,0.1)", alignSelf: "flex-start", backgroundColor: "rgba(255,255,255,0.04)" },
  escalateToggleActive: { backgroundColor: "rgba(255,111,0,0.15)", borderColor: "rgba(255,111,0,0.4)" },
  escalateText: { fontSize: 12, color: "#A0A0A0", fontWeight: "500" },
  messagesArea: { flex: 1 },
  inputBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingTop: 8,
    paddingBottom: Platform.OS === "ios" ? 20 : 14,
    gap: 10,
    backgroundColor: "rgba(255,255,255,0.03)",
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.08)",
  },
  inputPill: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.08)",
    borderRadius: 26,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.18)",
    paddingHorizontal: 18,
    height: 52,
  },
  input: { flex: 1, color: "#FFFFFF", fontSize: 15, paddingVertical: 0 },
  sendBtn: { borderRadius: 25, overflow: "hidden" },
  sendBtnDisabled: { opacity: 0.4 },
  sendGradient: { width: 50, height: 50, alignItems: "center", justifyContent: "center", borderRadius: 25 },
  loadingCenter: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12 },
  loadingText: { color: "#A0A0A0", fontSize: 14 },
  emptyChat: { alignItems: "center", paddingTop: 60, paddingHorizontal: 32, gap: 12 },
  emptyChatText: { color: "#A0A0A0", fontSize: 14, textAlign: "center", lineHeight: 22 },
  ticketsList: { paddingHorizontal: 16, paddingVertical: 8, paddingBottom: 80 },
  ticketCard: { backgroundColor: "rgba(255,255,255,0.05)", borderRadius: 16, borderWidth: 1, borderColor: "rgba(255,255,255,0.1)", padding: 14, marginBottom: 10 },
  ticketHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 6 },
  ticketCode: { fontSize: 12, fontWeight: "700", color: ACCENT },
  priorityBadge: { borderWidth: 1, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 2 },
  priorityText: { fontSize: 10, fontWeight: "700" },
  ticketSubject: { fontSize: 14, fontWeight: "600", color: "#FFFFFF", marginBottom: 4 },
  ticketCategory: { fontSize: 12, color: "#A0A0A0", marginBottom: 8 },
  ticketFooter: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  statusBadge: { flexDirection: "row", alignItems: "center", gap: 5 },
  statusDot: { width: 6, height: 6, borderRadius: 3 },
  statusText: { fontSize: 11, color: "#A0A0A0", fontWeight: "600" },
  ticketDate: { fontSize: 11, color: "#555" },
  emptyTickets: { alignItems: "center", paddingTop: 80, gap: 10, paddingHorizontal: 32 },
  emptyTicketsText: { fontSize: 16, fontWeight: "600", color: "#FFFFFF" },
  emptyTicketsSubtext: { fontSize: 13, color: "#A0A0A0", textAlign: "center", lineHeight: 20 },

  // Actions tab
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
  actionMessageSuccess: { backgroundColor: "rgba(0,200,83,0.1)", borderColor: "rgba(0,200,83,0.3)" },
  actionMessageError: { backgroundColor: "rgba(244,67,54,0.1)", borderColor: "rgba(244,67,54,0.3)" },
  actionMessageText: { flex: 1, fontSize: 13, fontWeight: "600" },
  actionCard: {
    backgroundColor: "rgba(255,255,255,0.05)",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
    marginBottom: 12,
    overflow: "hidden",
  },
  actionCardHeader: { flexDirection: "row", alignItems: "center", gap: 12, padding: 14 },
  actionCardIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: "rgba(145,4,18,0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  actionCardTitle: { fontSize: 14, fontWeight: "700", color: "#FFFFFF" },
  actionCardSubtitle: { fontSize: 11, color: "#A0A0A0", marginTop: 2 },
  actionCardBody: { paddingHorizontal: 14, paddingBottom: 16, paddingTop: 4 },
  fieldLabel: { fontSize: 12, fontWeight: "600", color: "#A0A0A0", marginBottom: 6, marginTop: 10 },
  fieldRow: { flexDirection: "row", gap: 10 },
  fieldHalf: { flex: 1 },
  fieldInput: {
    backgroundColor: "rgba(255,255,255,0.08)",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.18)",
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: "#FFFFFF",
    fontSize: 14,
  },
  fieldInputMultiline: { minHeight: 80, textAlignVertical: "top" },
  fieldDropdown: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "rgba(255,255,255,0.08)",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.18)",
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  dropdownValueText: { color: "#FFFFFF", fontSize: 14 },
  dropdownPlaceholderText: { color: "rgba(255,255,255,0.35)", fontSize: 14 },
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.55)", justifyContent: "center", padding: 32 },
  dropdownModal: {
    backgroundColor: "#13131a",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
    paddingVertical: 6,
  },
  dropdownOption: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 18,
    paddingVertical: 14,
  },
  dropdownOptionText: { color: "#FFFFFF", fontSize: 15 },
  primaryButton: {
    backgroundColor: ACCENT,
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: "center",
    marginTop: 16,
  },
  primaryButtonDisabled: { opacity: 0.6 },
  primaryButtonText: { color: "#FFFFFF", fontSize: 14, fontWeight: "700" },
});

export default AgentScreen;
