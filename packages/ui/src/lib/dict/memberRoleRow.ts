/** `memberRoleRow` — yerleşik tr/en metinleri (bileşen başına sözlük parçası; `lib/messages.ts` birleştirir). */
const tr = {
  roles: {
    owner: { label: "Sahip", description: "Tam yetki ve faturalandırma" },
    admin: { label: "Yönetici", description: "Üyeleri ve dağıtımları yönetir" },
    member: { label: "Üye", description: "Dağıtım yapar ve ortamları düzenler" },
    viewer: { label: "İzleyici", description: "Yalnızca görüntüleme erişimi" },
  },
  status: { active: "Aktif", invited: "Davet bekliyor" },
  you: "Siz",
  role: (name: string) => `${name} rolü`,
  roleLocked: (name: string, role: string) => `${name} rolü: ${role} (kilitli)`,
  actions: (name: string) => `${name} için işlemler`,
  resend: "Daveti yeniden gönder",
  cancelInvite: "Daveti iptal et",
  remove: "Üyeyi kaldır",
  invitePlaceholder: "ornek@deploylens.io",
  invite: "Üye davet et",
  inviteEmail: "Davet edilecek e-posta",
  inviteRole: "Davet rolü",
};

const en: typeof tr = {
  roles: {
    owner: { label: "Owner", description: "Full access and billing" },
    admin: { label: "Admin", description: "Manages members and deployments" },
    member: { label: "Member", description: "Deploys and edits environments" },
    viewer: { label: "Viewer", description: "View-only access" },
  },
  status: { active: "Active", invited: "Invite pending" },
  you: "You",
  role: (name) => `${name} role`,
  roleLocked: (name, role) => `${name} role: ${role} (locked)`,
  actions: (name) => `Actions for ${name}`,
  resend: "Resend invite",
  cancelInvite: "Cancel invite",
  remove: "Remove member",
  invitePlaceholder: "example@deploylens.io",
  invite: "Invite member",
  inviteEmail: "Email to invite",
  inviteRole: "Invite role",
};

export const memberRoleRowMessages = { tr, en };
