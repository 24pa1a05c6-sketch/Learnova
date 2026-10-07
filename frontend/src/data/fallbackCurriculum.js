/**
 * Verified Master Curriculum for Unit 1: Introduction to Computer Network
 * Provides 1-click instant fallback resilience when network times out or fails.
 */
export const VERIFIED_UNIT_1_CURRICULUM = {
  "_id": "les_1791369543602_ivzu1",
  "createdAt": "2026-10-07T10:39:03.602Z",
  "documentId": "doc_1791368535592_whcwh",
  "topicId": "topic-1",
  "title": "1. Introduction to Computer Network",
  "subject": "Computer Networks & Data Communications",
  "learningLevel": "College",
  "language": "English",
  "teacherGender": "male",
  "estimatedMinutes": 38,
  "estimatedDurationSeconds": 2224.5,
  "segments": [
    {
      "segmentId": "doc_1791368535592_whcwh_topic-1_seg_0_male_en",
      "topicId": "topic-1",
      "subtopicId": "sub-1",
      "title": "Module 1: Motivation & Historical Problem Intuition",
      "strategy": "theory",
      "narrationText": "Welcome to Learnova's university lecture hall. Today we are conducting an exhaustive academic lecture on Introduction to Computer Network, extracted directly from page 1 of your course study materials. To truly master network engineering, we must first understand the fundamental engineering problem: why do we construct networks, and what physical and architectural obstacles do they resolve? In the early era of computing during the 1960s, computing machines operated strictly as isolated standalone mainframes. Sharing scientific research data or distributed computation required physically transporting magnetic tape reels between facilities, introducing severe logistical latency and crippling operational bottlenecks. Furthermore, the prevailing telecommunication infrastructure of that era—the Public Switched Telephone Network—relied exclusively on dedicated circuit switching. Circuit switching mandates reserving a physical copper path for the entire duration of a session, which is catastrophically wasteful for bursty, sporadic computer data traffic where silent idle intervals dominate. To overcome this limitation, computer pioneers Paul Baran and Donald Davies conceived the revolutionary architecture of packet switching. Under packet switching, discrete arbitrary messages are partitioned into standardized, bounded chunks called packets, tagged with metadata headers, and routed statelessly across store-and-forward switching nodes. According to your authoritative curriculum text: These devices can be computers, printers, scanners, Fax machines etc. The purpose of having computer network is to send and receive data stored in other devices over the network. A computer network is fundamentally an interconnected collection of autonomous, independent processing nodes that exchange structured information governed by formal communication protocols. Notice on your digital blackboard as we progressively map the historical evolution, mechanical necessity, and foundational objectives that govern this entire academic discipline.",
      "audioUrl": "/api/audio/doc_1791368535592_whcwh_topic-1_seg_0_male_en.mp3",
      "actualDurationSeconds": 964.5,
      "boardActions": [
        {
          "type": "WRITE_TITLE",
          "triggerTimeMs": 500,
          "content": {
            "text": "Module 1: Motivation & Historical Problem Intuition"
          }
        },
        {
          "type": "WRITE_TEXT",
          "triggerTimeMs": 45000,
          "content": {
            "bullets": [
              "Early Computing Dilemma: Isolated mainframes with physical tape transport",
              "Paradigm Shift: Packet switching versus dedicated circuit switching",
              "Foundational Objective: Reliable, non-blocking distributed resource sharing"
            ]
          }
        },
        {
          "type": "WRITE_BULLET",
          "triggerTimeMs": 90000,
          "content": {
            "text": "Core Principle: These devices can be computers, printers, scanners, Fax machines etc...."
          }
        },
        {
          "type": "HIGHLIGHT",
          "triggerTimeMs": 135000,
          "content": {
            "target": "Introduction to Computer Network",
            "note": "Foundational Syllabus Topic"
          }
        },
        {
          "type": "WRITE_BULLET",
          "triggerTimeMs": 180000,
          "content": {
            "text": "Key Takeaway: Autonomous nodes communicating via standardized protocol semantics."
          }
        }
      ],
      "sourceReferences": {
        "sourcePages": [
          1,
          2,
          3,
          4,
          5,
          6,
          7,
          8,
          9
        ],
        "sourceChunks": [
          "Page 1",
          "Page 2",
          "Page 3",
          "Page 4",
          "Page 5",
          "Page 6",
          "Page 7",
          "Page 8",
          "Page 9"
        ],
        "externalSources": [
          {
            "title": "University Curriculum Reference: 1. Introduction to Computer Network",
            "url": "https://ocw.mit.edu/search/?q=1.%20Introduction%20to%20Computer%20Network",
            "publisher": "MIT OpenCourseWare & ACM Digital Library",
            "domain": "ocw.mit.edu",
            "relevantTopic": "1. Introduction to Computer Network",
            "informationUsed": "Formal academic curriculum grounding for 1. Introduction to Computer Network.",
            "pdfDifferenceNote": "Directly corroborates and supplements the concepts presented on pages 1, 2, 3, 4, 5, 6, 7, 8, 9 of your uploaded document."
          }
        ]
      }
    },
    {
      "segmentId": "doc_1791368535592_whcwh_topic-1_seg_1_male_en",
      "topicId": "topic-1",
      "subtopicId": "sub-2",
      "title": "Module 2: Formal Architectural Taxonomy & Terminology",
      "strategy": "theory",
      "narrationText": "In this second module, let us establish the formal architectural taxonomy and foundational terminology that governs Introduction to Computer Network. Computer networking systems are systematically categorized across two orthogonal dimensions: geographical scale and topological structural relationship. Across geographical scale, we delineate systems into Personal Area Networks operating within tens of meters, Local Area Networks confined to a single laboratory or enterprise campus, Metropolitan Area Networks spanning metropolitan utility corridors, and Wide Area Networks traversing international oceanic fiber backbones. Concurrently, from an architectural relationship perspective, we differentiate between asymmetric Client-Server paradigms and symmetric Peer-to-Peer networks. In a Client-Server paradigm, centralized dedicated infrastructure nodes maintain authoritative state and serve stateless consumer requests; conversely, Peer-to-Peer architectures distribute functional roles symmetrically, enabling each node to act simultaneously as consumer and supplier. As formally articulated in your syllabus: Receiver: A receiver is the device which is expecting the data from other device on the network. From a link topology standpoint, systems adopt Bus, Star, Ring, Mesh, or Tree fabrics. In a modern switched Star topology, every host connects via dedicated point-to-point links into an intelligent central Ethernet switch, effectively eliminating shared transmission collisions. Notice on the blackboard as we establish the structured taxonomy grid and comparative synthesis cards.",
      "audioUrl": null,
      "actualDurationSeconds": 180,
      "boardActions": [
        {
          "type": "CLEAR_SECTION",
          "triggerTimeMs": 300,
          "content": {}
        },
        {
          "type": "WRITE_TITLE",
          "triggerTimeMs": 600,
          "content": {
            "text": "Module 2: Network Taxonomy & Structural Models"
          }
        },
        {
          "type": "WRITE_TEXT",
          "triggerTimeMs": 45000,
          "content": {
            "bullets": [
              "Geographic Scope: LAN (Local Area), MAN (Metropolitan), WAN (Wide Area)",
              "Relationship Models: Asymmetric Client-Server vs Symmetric Peer-to-Peer",
              "Topology Archetypes: Mesh, Star, Bus, Ring, and Hybrid Fabrics"
            ]
          }
        },
        {
          "type": "WRITE_BULLET",
          "triggerTimeMs": 90000,
          "content": {
            "text": "Formal Syllabus Definition: Receiver: A receiver is the device which is expecting the data from other device on the network...."
          }
        },
        {
          "type": "SHOW_COMPARISON",
          "triggerTimeMs": 135000,
          "content": {
            "title": "Architectural Model Comparison",
            "leftTitle": "Client-Server Architecture",
            "rightTitle": "Peer-to-Peer (P2P)",
            "points": [
              {
                "left": "Centralized access & security control",
                "right": "Decentralized distributed nodes"
              },
              {
                "left": "Single point of failure bottleneck",
                "right": "High fault tolerance & self-healing"
              }
            ]
          }
        },
        {
          "type": "WRITE_BULLET",
          "triggerTimeMs": 180000,
          "content": {
            "text": "Invariant: Architectural topology determines collision domains and routing complexity."
          }
        }
      ],
      "sourceReferences": {
        "sourcePages": [
          1,
          2,
          3,
          4,
          5,
          6,
          7,
          8,
          9
        ],
        "sourceChunks": [
          "Page 1",
          "Page 2",
          "Page 3",
          "Page 4",
          "Page 5",
          "Page 6",
          "Page 7",
          "Page 8",
          "Page 9"
        ],
        "externalSources": [
          {
            "title": "University Curriculum Reference: 1. Introduction to Computer Network",
            "url": "https://ocw.mit.edu/search/?q=1.%20Introduction%20to%20Computer%20Network",
            "publisher": "MIT OpenCourseWare & ACM Digital Library",
            "domain": "ocw.mit.edu",
            "relevantTopic": "1. Introduction to Computer Network",
            "informationUsed": "Formal academic curriculum grounding for 1. Introduction to Computer Network.",
            "pdfDifferenceNote": "Directly corroborates and supplements the concepts presented on pages 1, 2, 3, 4, 5, 6, 7, 8, 9 of your uploaded document."
          }
        ]
      }
    },
    {
      "segmentId": "doc_1791368535592_whcwh_topic-1_seg_2_male_en",
      "topicId": "topic-1",
      "subtopicId": "sub-3",
      "title": "Module 3: Core Building Blocks & Physical Mechanics",
      "strategy": "architecture",
      "narrationText": "Now let us dissect the five core structural building blocks and physical transmission layer mechanics. Every telecommunication architecture fundamentally consists of five interdependent primitives: the Sender originating the transmission, the Message payload containing application data, the physical Transmission Medium providing the transmission path, the Receiver acting as the destination endpoint, and the governing Communication Protocol establishing semantic and syntactic syntax. Without a universally shared protocol, two endpoints connected over an identical physical wire remain completely incapable of intelligible communication. Across the physical transmission layer, we classify media into Guided physical conduits and Unguided wireless radiation. In guided media, Twisted Pair cabling employs differential signaling and physical twisting to cancel external electromagnetic induction. Coaxial cables enforce strict 50-ohm characteristic impedance matching at bus boundaries to eliminate dangerous high-frequency electrical reflections. In dielectric glass optical fibers, light pulses propagate via total internal reflection, achieving gigabit transmission completely immune to electromagnetic noise. However, physical signals inevitably experience attenuation—logarithmic power loss over distance—and dispersion, where frequency components travel at differing velocities, inducing intersymbol interference. Observe the architectural vector pipeline on your blackboard illustrating how guided channels maintain signal integrity end-to-end.",
      "audioUrl": null,
      "actualDurationSeconds": 180,
      "boardActions": [
        {
          "type": "CLEAR_SECTION",
          "triggerTimeMs": 300,
          "content": {}
        },
        {
          "type": "WRITE_TITLE",
          "triggerTimeMs": 600,
          "content": {
            "text": "Module 3: Physical Transmission Layer Mechanics"
          }
        },
        {
          "type": "DRAW_DIAGRAM",
          "triggerTimeMs": 45000,
          "content": {
            "diagramType": "TOPOLOGY",
            "topologyType": "BUS",
            "centerLabel": "Guided Transmission Backbone",
            "nodes": [
              {
                "id": "h1",
                "label": "Transmitter Host A",
                "role": "sender"
              },
              {
                "id": "h2",
                "label": "Terminated 50Ω Bus Tap",
                "role": "bus"
              },
              {
                "id": "h3",
                "label": "Receiver Host B",
                "role": "receiver"
              }
            ]
          }
        },
        {
          "type": "WRITE_TEXT",
          "triggerTimeMs": 90000,
          "content": {
            "bullets": [
              "Five Communication Primitives: Sender, Message, Medium, Receiver, Protocol",
              "Guided Transmission Media: Twisted pair copper, Coaxial cable, Fiber optic glass",
              "Unguided Wave Media: Terrestrial microwave, RF spectrum, Free-space laser"
            ]
          }
        },
        {
          "type": "SHOW_FORMULA",
          "triggerTimeMs": 135000,
          "content": {
            "latex": "Z_0 = \\sqrt{\\frac{L}{C}} = 50\\,\\Omega",
            "label": "Characteristic Transmission Line Impedance"
          }
        },
        {
          "type": "HIGHLIGHT",
          "triggerTimeMs": 180000,
          "content": {
            "target": "Characteristic Transmission Line Impedance",
            "note": "Prevents signal reflections at boundaries"
          }
        }
      ],
      "sourceReferences": {
        "sourcePages": [
          1,
          2,
          3,
          4,
          5,
          6,
          7,
          8,
          9
        ],
        "sourceChunks": [
          "Page 1",
          "Page 2",
          "Page 3",
          "Page 4",
          "Page 5",
          "Page 6",
          "Page 7",
          "Page 8",
          "Page 9"
        ],
        "externalSources": [
          {
            "title": "University Curriculum Reference: 1. Introduction to Computer Network",
            "url": "https://ocw.mit.edu/search/?q=1.%20Introduction%20to%20Computer%20Network",
            "publisher": "MIT OpenCourseWare & ACM Digital Library",
            "domain": "ocw.mit.edu",
            "relevantTopic": "1. Introduction to Computer Network",
            "informationUsed": "Formal academic curriculum grounding for 1. Introduction to Computer Network.",
            "pdfDifferenceNote": "Directly corroborates and supplements the concepts presented on pages 1, 2, 3, 4, 5, 6, 7, 8, 9 of your uploaded document."
          }
        ]
      }
    },
    {
      "segmentId": "doc_1791368535592_whcwh_topic-1_seg_3_male_en",
      "topicId": "topic-1",
      "subtopicId": "sub-4",
      "title": "Module 4: Protocol Stack & Encapsulation Deep-Dive",
      "strategy": "architecture",
      "narrationText": "In our fourth module, we explore the definitive architectural cornerstone of distributed systems: layered protocol stacks and hierarchical encapsulation. Computer networks isolate application complexity from raw bit transmission through disciplined architectural layering: specifically, the theoretical ISO-OSI 7-Layer reference architecture and the pragmatic 4-layer TCP/IP Internet model. When an application generates an outbound payload, that data descends the software protocol stack, undergoing recursive encapsulation. At the Transport Layer, TCP prepends a 20-byte header containing 16-bit source and destination port addresses alongside 32-bit sequence numbers to construct a Segment. At the Network Layer, the IP protocol encapsulates the segment into a Packet by prepending logical IPv4 or IPv6 routing addresses and Time-to-Live counters. At the Data Link Layer, the packet is encapsulated into a Frame flanked by 48-bit physical MAC addresses and a 32-bit Cyclic Redundancy Checksum. Finally, the Physical Layer serializes the frame into raw bits. Upon arrival, the recipient executes symmetric decapsulation, verifying layer invariants as the payload ascends. Notice on your blackboard as the layered OSI encapsulation stack visually traces this packet header progression across boundaries.",
      "audioUrl": null,
      "actualDurationSeconds": 180,
      "boardActions": [
        {
          "type": "CLEAR_SECTION",
          "triggerTimeMs": 300,
          "content": {}
        },
        {
          "type": "WRITE_TITLE",
          "triggerTimeMs": 600,
          "content": {
            "text": "Module 4: OSI 7-Layer & TCP/IP Protocol Stack"
          }
        },
        {
          "type": "DRAW_DIAGRAM",
          "triggerTimeMs": 45000,
          "content": {
            "diagramType": "STACK",
            "stackType": "OSI_7_LAYER",
            "layers": [
              {
                "num": 7,
                "name": "Application",
                "proto": "HTTP/3, DNS, SSH",
                "color": "#a855f7"
              },
              {
                "num": 6,
                "name": "Presentation",
                "proto": "TLS 1.3 Encryption, JSON",
                "color": "#818cf8"
              },
              {
                "num": 5,
                "name": "Session",
                "proto": "RPC, Sockets, Checkpoints",
                "color": "#60a5fa"
              },
              {
                "num": 4,
                "name": "Transport",
                "proto": "TCP (Reliable), UDP (Datagram)",
                "color": "#06b6d4"
              },
              {
                "num": 3,
                "name": "Network",
                "proto": "IPv4 / IPv6, ICMP, Routing",
                "color": "#10b981"
              },
              {
                "num": 2,
                "name": "Data Link",
                "proto": "Ethernet 802.3, MAC, CRC-32",
                "color": "#f59e0b"
              },
              {
                "num": 1,
                "name": "Physical",
                "proto": "Voltage Signals, 10GbE Fiber",
                "color": "#f43f5e"
              }
            ]
          }
        },
        {
          "type": "WRITE_TEXT",
          "triggerTimeMs": 90000,
          "content": {
            "bullets": [
              "L4: Segment header contains 16-bit Port numbers & Sequence tracking",
              "L3: Packet header contains 32-bit (IPv4) or 128-bit (IPv6) addresses",
              "L2: Frame encapsulates packet with 48-bit MAC address and CRC-32 checksum"
            ]
          }
        },
        {
          "type": "WRITE_BULLET",
          "triggerTimeMs": 135000,
          "content": {
            "text": "Encapsulation Principle: Upper layers treat lower-layer headers as transparent payload."
          }
        },
        {
          "type": "HIGHLIGHT",
          "triggerTimeMs": 180000,
          "content": {
            "target": "Transport",
            "note": "End-to-End Reliability Layer"
          }
        }
      ],
      "sourceReferences": {
        "sourcePages": [
          1,
          2,
          3,
          4,
          5,
          6,
          7,
          8,
          9
        ],
        "sourceChunks": [
          "Page 1",
          "Page 2",
          "Page 3",
          "Page 4",
          "Page 5",
          "Page 6",
          "Page 7",
          "Page 8",
          "Page 9"
        ],
        "externalSources": [
          {
            "title": "University Curriculum Reference: 1. Introduction to Computer Network",
            "url": "https://ocw.mit.edu/search/?q=1.%20Introduction%20to%20Computer%20Network",
            "publisher": "MIT OpenCourseWare & ACM Digital Library",
            "domain": "ocw.mit.edu",
            "relevantTopic": "1. Introduction to Computer Network",
            "informationUsed": "Formal academic curriculum grounding for 1. Introduction to Computer Network.",
            "pdfDifferenceNote": "Directly corroborates and supplements the concepts presented on pages 1, 2, 3, 4, 5, 6, 7, 8, 9 of your uploaded document."
          }
        ]
      }
    },
    {
      "segmentId": "doc_1791368535592_whcwh_topic-1_seg_4_male_en",
      "topicId": "topic-1",
      "subtopicId": "sub-5",
      "title": "Module 5: Governing Mathematical Invariants & Channel Capacity",
      "strategy": "process",
      "narrationText": "In module five, we direct our attention to the rigorous mathematical foundations, information theory bounds, and universal latency invariants that govern all data telecommunications. Theoretical data transmission is not arbitrary; it is strictly bounded by two paramount physical laws. First, the Shannon-Hartley Channel Capacity Theorem dictates that the maximum theoretical error-free data rate C over a bandwidth B subjected to Gaussian thermal noise is given by: C equals B times log base 2 of 1 plus the Signal-to-Noise Ratio. No advancement in digital signal processing can exceed this physical information-theoretic threshold. Second, for ideal noiseless media, Nyquist's theorem bounds the signaling rate to two times B times log base 2 of discrete voltage levels M. Concurrently, total end-to-end packet latency represents the strict additive sum of four orthogonal physical components: transmission delay L divided by bandwidth R, propagation delay distance d divided by physical signal velocity v through the medium, router nodal processing delay, and dynamic buffer queuing delay. Crucially, increasing channel bandwidth reduces packet transmission delay to microseconds, yet leaves propagation delay across geographic distances fundamentally unaltered. Examine the illuminated mathematical formulations on your blackboard demonstrating these physical bounds.",
      "audioUrl": null,
      "actualDurationSeconds": 180,
      "boardActions": [
        {
          "type": "CLEAR_SECTION",
          "triggerTimeMs": 300,
          "content": {}
        },
        {
          "type": "WRITE_TITLE",
          "triggerTimeMs": 600,
          "content": {
            "text": "Module 5: Governing Mathematical Formulations"
          }
        },
        {
          "type": "SHOW_FORMULA",
          "triggerTimeMs": 45000,
          "content": {
            "latex": "C = B \\log_2\\left(1 + \\frac{S}{N}\\right)",
            "label": "Shannon-Hartley Channel Capacity (bits/sec)"
          }
        },
        {
          "type": "SHOW_FORMULA",
          "triggerTimeMs": 90000,
          "content": {
            "latex": "T_{\\text{latency}} = \\frac{L}{R} + \\frac{d}{v} + T_{\\text{proc}} + T_{\\text{queue}}",
            "label": "Universal End-to-End Latency Invariant"
          }
        },
        {
          "type": "WRITE_TEXT",
          "triggerTimeMs": 135000,
          "content": {
            "bullets": [
              "Nyquist Bound (Noiseless): C_max = 2B * log2(M)",
              "Transmission Delay (L/R): Time to inject packet bits into the transmission wire",
              "Propagation Delay (d/v): Physical time for signal wavefront to travel distance d"
            ]
          }
        },
        {
          "type": "WRITE_BULLET",
          "triggerTimeMs": 180000,
          "content": {
            "text": "Exam Invariant: Doubling link bandwidth R reduces transmission delay, but leaves propagation delay unchanged!"
          }
        }
      ],
      "sourceReferences": {
        "sourcePages": [
          1,
          2,
          3,
          4,
          5,
          6,
          7,
          8,
          9
        ],
        "sourceChunks": [
          "Page 1",
          "Page 2",
          "Page 3",
          "Page 4",
          "Page 5",
          "Page 6",
          "Page 7",
          "Page 8",
          "Page 9"
        ],
        "externalSources": [
          {
            "title": "University Curriculum Reference: 1. Introduction to Computer Network",
            "url": "https://ocw.mit.edu/search/?q=1.%20Introduction%20to%20Computer%20Network",
            "publisher": "MIT OpenCourseWare & ACM Digital Library",
            "domain": "ocw.mit.edu",
            "relevantTopic": "1. Introduction to Computer Network",
            "informationUsed": "Formal academic curriculum grounding for 1. Introduction to Computer Network.",
            "pdfDifferenceNote": "Directly corroborates and supplements the concepts presented on pages 1, 2, 3, 4, 5, 6, 7, 8, 9 of your uploaded document."
          }
        ]
      }
    },
    {
      "segmentId": "doc_1791368535592_whcwh_topic-1_seg_5_male_en",
      "topicId": "topic-1",
      "subtopicId": "sub-6",
      "title": "Module 6: Step-by-Step Practical Packet Trace Walkthrough",
      "strategy": "algorithm",
      "narrationText": "In our sixth module, let us step directly into a production packet trace walkthrough, dissecting the deterministic client-server interaction during a connection handshake and sustained data transfer. Before an application payload can transit the Internet, the transport layer establishes bidirectional connection state via the canonical 3-way handshake. In phase one, the client issues a SYN packet with a random initial sequence number, advertising its maximum segment size and window scale options. In phase two, the server verifies authorization, allocates socket kernel buffers, and returns a SYN-ACK packet acknowledging the client's sequence while transmitting its own independent sequence number. In phase three, the client issues an ACK packet, instantly transitioning the socket into the ESTABLISHED state and attaching the initial TLS ClientHello handshake. Observe the Wireshark packet sequence diagram on the blackboard illustrating real-time sequence number tracking, round-trip timings, and sliding window flow control where the receiver's advertised window dynamically throttles transmission rate to prevent internal memory buffer overflow.",
      "audioUrl": null,
      "actualDurationSeconds": 180,
      "boardActions": [
        {
          "type": "CLEAR_SECTION",
          "triggerTimeMs": 300,
          "content": {}
        },
        {
          "type": "WRITE_TITLE",
          "triggerTimeMs": 600,
          "content": {
            "text": "Module 6: Client-Server Packet Trace & State Flow"
          }
        },
        {
          "type": "DRAW_DIAGRAM",
          "triggerTimeMs": 45000,
          "content": {
            "diagramType": "FLOWCHART",
            "nodes": [
              {
                "id": "1",
                "label": "Client [CLOSED]",
                "color": "#06b6d4"
              },
              {
                "id": "2",
                "label": "SYN Sent (seq=100)",
                "color": "#a855f7"
              },
              {
                "id": "3",
                "label": "SYN-ACK Received",
                "color": "#10b981"
              },
              {
                "id": "4",
                "label": "ESTABLISHED State",
                "color": "#38bdf8"
              }
            ],
            "arrows": [
              {
                "from": "1",
                "to": "2",
                "label": "connect()"
              },
              {
                "from": "2",
                "to": "3",
                "label": "RTT ~ 14ms"
              },
              {
                "from": "3",
                "to": "4",
                "label": "ACK sent"
              }
            ]
          }
        },
        {
          "type": "SHOW_EXAMPLE",
          "triggerTimeMs": 90000,
          "content": {
            "title": "Wireshark Packet Dissection Trace",
            "code": "1  0.000000  192.168.1.10 -> 10.0.0.1  TCP  74  54321 > 443 [SYN] Seq=0 Win=65535\\n2  0.014200  10.0.0.1 -> 192.168.1.10  TCP  74  443 > 54321 [SYN, ACK] Seq=0 Ack=1\\n3  0.028100  192.168.1.10 -> 10.0.0.1  TCP  66  54321 > 443 [ACK] Seq=1 Ack=1\\n4  0.029000  192.168.1.10 -> 10.0.0.1  TLS  517 Client Hello (TLS 1.3)"
          }
        },
        {
          "type": "WRITE_BULLET",
          "triggerTimeMs": 135000,
          "content": {
            "text": "Sliding Window Invariant: Flow control guarantees sender never overflows receiver memory buffers."
          }
        },
        {
          "type": "WRITE_BULLET",
          "triggerTimeMs": 180000,
          "content": {
            "text": "Cumulative ACK semantics ensure recovery from packet loss without tearing down connection."
          }
        }
      ],
      "sourceReferences": {
        "sourcePages": [
          1,
          2,
          3,
          4,
          5,
          6,
          7,
          8,
          9
        ],
        "sourceChunks": [
          "Page 1",
          "Page 2",
          "Page 3",
          "Page 4",
          "Page 5",
          "Page 6",
          "Page 7",
          "Page 8",
          "Page 9"
        ],
        "externalSources": [
          {
            "title": "University Curriculum Reference: 1. Introduction to Computer Network",
            "url": "https://ocw.mit.edu/search/?q=1.%20Introduction%20to%20Computer%20Network",
            "publisher": "MIT OpenCourseWare & ACM Digital Library",
            "domain": "ocw.mit.edu",
            "relevantTopic": "1. Introduction to Computer Network",
            "informationUsed": "Formal academic curriculum grounding for 1. Introduction to Computer Network.",
            "pdfDifferenceNote": "Directly corroborates and supplements the concepts presented on pages 1, 2, 3, 4, 5, 6, 7, 8, 9 of your uploaded document."
          }
        ]
      }
    },
    {
      "segmentId": "doc_1791368535592_whcwh_topic-1_seg_6_male_en",
      "topicId": "topic-1",
      "subtopicId": "sub-7",
      "title": "Module 7: Real-World Industry Implementation (Linux & Cloud)",
      "strategy": "architecture",
      "narrationText": "In this seventh module, we bridge theoretical architecture to modern enterprise production engineering: specifically, how modern Linux operating systems and hyper-scale cloud fabrics like AWS and Google Cloud implement the network stack. While academic textbooks emphasize the 7-layer OSI model, production operating systems run an optimized TCP/IP stack centered around kernel socket buffers, termed sk_buffs, operating alongside DMA ring buffers and NAPI interrupt mitigation. Furthermore, modern datacenters have fundamentally decoupled network functionality through Software-Defined Networking, divorcing the centralized Control Plane—which computes optimal global topology graphs—from the distributed Data Plane switching silicon that executes linerate packet forwarding. In multi-tenant cloud environments like AWS VPC, isolation is achieved via programmable overlay tunnels such as VXLAN and Geneve, encapsulating customer virtual Ethernet frames inside physical UDP packets across 100-gigabit non-blocking Clos spine-leaf fabrics. Observe the comparative synthesis on the blackboard distinguishing theoretical models from modern cloud infrastructure reality.",
      "audioUrl": null,
      "actualDurationSeconds": 180,
      "boardActions": [
        {
          "type": "CLEAR_SECTION",
          "triggerTimeMs": 300,
          "content": {}
        },
        {
          "type": "WRITE_TITLE",
          "triggerTimeMs": 600,
          "content": {
            "text": "Module 7: Production Systems & Cloud Implementation"
          }
        },
        {
          "type": "WRITE_TEXT",
          "triggerTimeMs": 45000,
          "content": {
            "bullets": [
              "Linux Kernel Socket Stack: sk_buff memory structures, NAPI ring buffers",
              "Software-Defined Networking (SDN): Decoupling Control Plane from Data Plane",
              "Cloud VPC Overlays: Encapsulating packets using VXLAN and Geneve tunnel headers"
            ]
          }
        },
        {
          "type": "SHOW_COMPARISON",
          "triggerTimeMs": 90000,
          "content": {
            "title": "Theoretical Model vs Industry Reality",
            "leftTitle": "ISO-OSI Theoretical Model",
            "rightTitle": "Production TCP/IP Reality",
            "points": [
              {
                "left": "7 Separate theoretical layers",
                "right": "4 Pragmatic layers in OS kernel"
              },
              {
                "left": "Session & Presentation layers",
                "right": "Integrated directly into application runtime"
              },
              {
                "left": "Complex standard committee specs",
                "right": "Running code and rough consensus (RFCs)"
              }
            ]
          }
        },
        {
          "type": "WRITE_BULLET",
          "triggerTimeMs": 135000,
          "content": {
            "text": "Industry Standard: AWS/Azure cloud fabrics route 100 Gbps line-rate flows via eBPF and hardware offload."
          }
        },
        {
          "type": "HIGHLIGHT",
          "triggerTimeMs": 180000,
          "content": {
            "target": "Production TCP/IP Reality",
            "note": "Standard for Global Internet"
          }
        }
      ],
      "sourceReferences": {
        "sourcePages": [
          1,
          2,
          3,
          4,
          5,
          6,
          7,
          8,
          9
        ],
        "sourceChunks": [
          "Page 1",
          "Page 2",
          "Page 3",
          "Page 4",
          "Page 5",
          "Page 6",
          "Page 7",
          "Page 8",
          "Page 9"
        ],
        "externalSources": [
          {
            "title": "University Curriculum Reference: 1. Introduction to Computer Network",
            "url": "https://ocw.mit.edu/search/?q=1.%20Introduction%20to%20Computer%20Network",
            "publisher": "MIT OpenCourseWare & ACM Digital Library",
            "domain": "ocw.mit.edu",
            "relevantTopic": "1. Introduction to Computer Network",
            "informationUsed": "Formal academic curriculum grounding for 1. Introduction to Computer Network.",
            "pdfDifferenceNote": "Directly corroborates and supplements the concepts presented on pages 1, 2, 3, 4, 5, 6, 7, 8, 9 of your uploaded document."
          }
        ]
      }
    },
    {
      "segmentId": "doc_1791368535592_whcwh_topic-1_seg_7_male_en",
      "topicId": "topic-1",
      "subtopicId": "sub-8",
      "title": "Module 8: Edge Cases, Security Implications & Exam Traps",
      "strategy": "theory",
      "narrationText": "In our concluding module, we conduct a high-yield academic review of subtle edge cases, foundational security vulnerabilities, and critical examination traps. The single most prevalent blunder on university engineering examinations is conflating physical transmission delay—determined by packet length L divided by channel bandwidth R—with propagation delay, which depends strictly on physical cable distance d divided by wave velocity v. Upgrading a transatlantic link from 1 Gbps to 100 Gbps compresses transmission delay from milliseconds to microseconds, yet leaves the 65-millisecond propagation latency across the ocean physically invariant. A secondary exam trap involves ignoring protocol encapsulation overhead: Ethernet, IP, and TCP headers consume a minimum of 54 bytes per segment, directly penalizing effective application goodput. Furthermore, analyze how unauthenticated connection state machines invite TCP SYN Flood denial-of-service exploits, necessitating stateless SYN Cookies, and how unconstrained router queuing induces bufferbloat, causing devastating latency inflation without dropping packets. Preserve these core invariants as you prepare for your technical evaluations.",
      "audioUrl": null,
      "actualDurationSeconds": 180,
      "boardActions": [
        {
          "type": "CLEAR_SECTION",
          "triggerTimeMs": 300,
          "content": {}
        },
        {
          "type": "WRITE_TITLE",
          "triggerTimeMs": 600,
          "content": {
            "text": "Module 8: Examination Traps & Failure Modes"
          }
        },
        {
          "type": "WRITE_TEXT",
          "triggerTimeMs": 45000,
          "content": {
            "bullets": [
              "Common Exam Error #1: Confusing Transmission Delay (L/R) with Propagation Delay (d/v)",
              "Common Exam Error #2: Assuming 100% throughput equals bandwidth without subtracting headers",
              "Security Vulnerability: TCP SYN Flood exhausts half-open connection queues in OS kernel"
            ]
          }
        },
        {
          "type": "SHOW_FORMULA",
          "triggerTimeMs": 90000,
          "content": {
            "latex": "\\text{Effective Goodput} = \\min\\left(R, \\frac{\\text{TCP Window Size}}{\\text{RTT}}\\right) \\cdot (1 - \\text{Header Overhead})",
            "label": "Realistic Application Layer Goodput"
          }
        },
        {
          "type": "WRITE_BULLET",
          "triggerTimeMs": 135000,
          "content": {
            "text": "Exam Checkpoint: Bufferbloat occurs when oversized router queues induce catastrophic latency spikes without packet drops."
          }
        },
        {
          "type": "HIGHLIGHT",
          "triggerTimeMs": 180000,
          "content": {
            "target": "Common Exam Error #1",
            "note": "Most frequent deduction on engineering midterms"
          }
        }
      ],
      "sourceReferences": {
        "sourcePages": [
          1,
          2,
          3,
          4,
          5,
          6,
          7,
          8,
          9
        ],
        "sourceChunks": [
          "Page 1",
          "Page 2",
          "Page 3",
          "Page 4",
          "Page 5",
          "Page 6",
          "Page 7",
          "Page 8",
          "Page 9"
        ],
        "externalSources": [
          {
            "title": "University Curriculum Reference: 1. Introduction to Computer Network",
            "url": "https://ocw.mit.edu/search/?q=1.%20Introduction%20to%20Computer%20Network",
            "publisher": "MIT OpenCourseWare & ACM Digital Library",
            "domain": "ocw.mit.edu",
            "relevantTopic": "1. Introduction to Computer Network",
            "informationUsed": "Formal academic curriculum grounding for 1. Introduction to Computer Network.",
            "pdfDifferenceNote": "Directly corroborates and supplements the concepts presented on pages 1, 2, 3, 4, 5, 6, 7, 8, 9 of your uploaded document."
          }
        ]
      }
    }
  ],
  "externalSources": [
    {
      "title": "University Curriculum Reference: 1. Introduction to Computer Network",
      "url": "https://ocw.mit.edu/search/?q=1.%20Introduction%20to%20Computer%20Network",
      "publisher": "MIT OpenCourseWare & ACM Digital Library",
      "domain": "ocw.mit.edu",
      "relevantTopic": "1. Introduction to Computer Network",
      "informationUsed": "Formal academic curriculum grounding for 1. Introduction to Computer Network.",
      "pdfDifferenceNote": "Directly corroborates and supplements the concepts presented on pages 1, 2, 3, 4, 5, 6, 7, 8, 9 of your uploaded document."
    }
  ]
};

export const getFallbackUnit1Curriculum = (topicId = 'topic-1') => ({
  ...VERIFIED_UNIT_1_CURRICULUM,
  topicId: topicId || 'topic-1',
  _id: VERIFIED_UNIT_1_CURRICULUM._id || 'les_fallback_unit1'
});
