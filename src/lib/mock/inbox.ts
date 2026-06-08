import type { Platform } from "@/generated/prisma/client";

export interface InboxMessageReply {
  id: string;
  sender: string;
  content: string;
  createdAt: Date;
  isUser: boolean;
}

export interface InboxMessageItem {
  id: string;
  senderName: string;
  senderAvatar: string | null;
  platform: Platform;
  type: "DM" | "COMMENT" | "MENTION";
  content: string;
  createdAt: Date;
  isRead: boolean;
  postPreview: {
    id: string;
    content: string;
    image?: string;
  } | null;
  replies: InboxMessageReply[];
}

export function generateMockInbox(): InboxMessageItem[] {
  const now = new Date();
  
  // Helpers to get dates relative to now
  const minutesAgo = (m: number) => new Date(now.getTime() - m * 60 * 1000);
  const hoursAgo = (h: number) => new Date(now.getTime() - h * 60 * 60 * 1000);
  const daysAgo = (d: number) => new Date(now.getTime() - d * 24 * 60 * 60 * 1000);

  return [
    {
      id: "inbox_msg_1",
      senderName: "Ahmet Yılmaz",
      senderAvatar: null,
      platform: "INSTAGRAM",
      type: "DM",
      content: "Merhaba, son gönderdiğiniz ürünün fiyatı nedir? Kargo detaylarını da öğrenebilir miyim?",
      createdAt: minutesAgo(12),
      isRead: false,
      postPreview: null,
      replies: []
    },
    {
      id: "inbox_msg_2",
      senderName: "Ceren Kaya",
      senderAvatar: null,
      platform: "FACEBOOK",
      type: "COMMENT",
      content: "Harika bir kampanya olmuş, katılım şartları nelerdir?",
      createdAt: minutesAgo(45),
      isRead: false,
      postPreview: {
        id: "post_prev_1",
        content: "Yaz Kampanyası Başladı! ☀️ Tüm ürünlerde %30 indirim fırsatını kaçırmayın.",
        image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=150&auto=format&fit=crop&q=60"
      },
      replies: []
    },
    {
      id: "inbox_msg_3",
      senderName: "Teknoloji Portalı",
      senderAvatar: null,
      platform: "TWITTER",
      type: "MENTION",
      content: "@OmniX ekibinin yeni sosyal medya entegrasyonu gerçekten çok hızlı çalışıyor. Tebrikler!",
      createdAt: hoursAgo(2),
      isRead: true,
      postPreview: null,
      replies: [
        {
          id: "rep_msg_3_1",
          sender: "Siz (OmniX)",
          content: "Çok teşekkür ederiz! Beğenmenize çok sevindik. Geri bildirimleriniz bizim için çok değerli. ✨",
          createdAt: hoursAgo(1.5),
          isUser: true
        }
      ]
    },
    {
      id: "inbox_msg_4",
      senderName: "Buse Demir",
      senderAvatar: null,
      platform: "TIKTOK",
      type: "COMMENT",
      content: "Bu ürünü nereden satın alabiliriz? Profildeki link çalışmıyor sanırım.",
      createdAt: hoursAgo(4),
      isRead: false,
      postPreview: {
        id: "post_prev_2",
        content: "30 Saniyede Sosyal Medya Analizi 📈 Sonuçlara inanamayacaksınız!",
      },
      replies: []
    },
    {
      id: "inbox_msg_5",
      senderName: "Mehmet Can",
      senderAvatar: null,
      platform: "LINKEDIN",
      type: "DM",
      content: "Merhabalar, iş ortaklığı teklifimiz hakkında sizinle görüşmek isteriz. Uygun bir zamanınız var mı?",
      createdAt: hoursAgo(6),
      isRead: true,
      postPreview: null,
      replies: []
    },
    {
      id: "inbox_msg_6",
      senderName: "Elif Sönmez",
      senderAvatar: null,
      platform: "INSTAGRAM",
      type: "COMMENT",
      content: "Renk seçenekleri mevcut mu acaba? Özellikle mavi rengini çok beğendim.",
      createdAt: hoursAgo(9),
      isRead: false,
      postPreview: {
        id: "post_prev_3",
        content: "Yeni Tasarım Koleksiyonumuz Satışta! 🎨 Kendinize en uygun rengi seçin.",
        image: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=150&auto=format&fit=crop&q=60"
      },
      replies: []
    },
    {
      id: "inbox_msg_7",
      senderName: "Kaan Arslan",
      senderAvatar: null,
      platform: "TWITTER",
      type: "DM",
      content: "API entegrasyonu konusunda bir hata alıyorum. Yardımcı olabilir misiniz?",
      createdAt: daysAgo(1),
      isRead: true,
      postPreview: null,
      replies: [
        {
          id: "rep_msg_7_1",
          sender: "Siz (OmniX)",
          content: "Kaan Bey merhaba, aldığınız hata kodunu veya ekran görüntüsünü bizimle paylaşabilir misiniz?",
          createdAt: daysAgo(0.9),
          isUser: true
        },
        {
          id: "rep_msg_7_2",
          sender: "Kaan Arslan",
          content: "Tabii, hata kodu: 403 Forbidden. Auth token'ı yeniledim ama sorun devam ediyor.",
          createdAt: daysAgo(0.8),
          isUser: false
        }
      ]
    },
    {
      id: "inbox_msg_8",
      senderName: "Selin Yıldız",
      senderAvatar: null,
      platform: "INSTAGRAM",
      type: "DM",
      content: "İş birliği yapmak istiyoruz, detaylı medya kitinizi gönderebilir misiniz?",
      createdAt: daysAgo(2),
      isRead: true,
      postPreview: null,
      replies: []
    },
    {
      id: "inbox_msg_9",
      senderName: "Deniz Yılmaz",
      senderAvatar: null,
      platform: "FACEBOOK",
      type: "DM",
      content: "Hafta sonu mağazanız açık mı? Adres bilgisi alabilir miyim?",
      createdAt: daysAgo(3),
      isRead: true,
      postPreview: null,
      replies: []
    },
    {
      id: "inbox_msg_10",
      senderName: "Zeynep Aksoy",
      senderAvatar: null,
      platform: "LINKEDIN",
      type: "COMMENT",
      content: "Harika bir girişim, ekibinizi tebrik ederim!",
      createdAt: daysAgo(4),
      isRead: true,
      postPreview: {
        id: "post_prev_4",
        content: "OmniX olarak 2. yılımızı kutluyoruz! 🎉 Bizi destekleyen herkese teşekkürler."
      },
      replies: []
    }
  ];
}
