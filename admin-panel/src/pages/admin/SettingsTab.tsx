import React from 'react';
import { Download, RotateCcw, Upload } from 'lucide-react';
import type { SiteSettings, StoreData } from '../../types/store';
import { AdminField, AdminImageField } from './AdminInputs';

interface SettingsTabProps {
  settings: SiteSettings;
  fullStore: StoreData;
  onChange: (next: SiteSettings) => void;
  onImportJson: (data: StoreData) => void;
  onResetDefaults: () => void;
}

export function SettingsTab({
  settings,
  fullStore,
  onChange,
  onImportJson,
  onResetDefaults,
}: SettingsTabProps) {
  const handleExport = () => {
    const blob = new Blob([JSON.stringify(fullStore, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mylittledream-store-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as StoreData;
        if (parsed && parsed.settings && Array.isArray(parsed.products)) {
          onImportJson(parsed);
        } else {
          alert('Invalid store JSON backup file.');
        }
      } catch {
        alert('Could not parse JSON file.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-8">
      {/* Branding & Logo */}
      <section className="border border-line bg-cream-50 p-6 space-y-4">
        <h3 className="font-serif text-2xl text-ink border-b border-line pb-2">
          Brand Identity &amp; Logo Space
        </h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <AdminField
            label="Brand Name"
            value={settings.brandName}
            onChange={(brandName) => onChange({ ...settings, brandName })}
          />
          <AdminField
            label="Monogram Fallback (before logo upload)"
            value={settings.logoPlaceholderText}
            onChange={(logoPlaceholderText) => onChange({ ...settings, logoPlaceholderText })}
          />
        </div>
        <AdminImageField
          label="Brand Logo (Cloudinary URL)"
          value={settings.logoUrl}
          onChange={(logoUrl) => onChange({ ...settings, logoUrl })}
          hint="Leave blank to show the minimal monogram placeholder until your logo is ready."
        />
        <AdminField
          label="Top Announcement Bar Text"
          value={settings.announcementText}
          onChange={(announcementText) => onChange({ ...settings, announcementText })}
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <AdminField
            label="Offer Banner Title"
            value={settings.offerBannerTitle}
            onChange={(offerBannerTitle) => onChange({ ...settings, offerBannerTitle })}
          />
          <AdminField
            label="Offer Banner Subtitle"
            value={settings.offerBannerSubtitle}
            onChange={(offerBannerSubtitle) => onChange({ ...settings, offerBannerSubtitle })}
          />
        </div>
      </section>

      {/* UPI QR & Shipping */}
      <section className="border border-line bg-cream-50 p-6 space-y-4">
        <h3 className="font-serif text-2xl text-ink border-b border-line pb-2">
          UPI QR Payment, COD &amp; Pan-India Shipping
        </h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <AdminField
            label="UPI ID (e.g. yourname@okicici)"
            value={settings.upiId}
            onChange={(upiId) => onChange({ ...settings, upiId })}
          />
          <AdminField
            label="UPI Account / Display Name"
            value={settings.upiAccountName}
            onChange={(upiAccountName) => onChange({ ...settings, upiAccountName })}
          />
        </div>
        <AdminImageField
          label="UPI QR Code Image (Cloudinary URL)"
          value={settings.upiQrImageUrl}
          onChange={(upiQrImageUrl) => onChange({ ...settings, upiQrImageUrl })}
          hint="Displayed on Checkout when customers select Scan UPI QR."
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <AdminField
            label="Free Shipping Above (₹)"
            type="number"
            value={String(settings.freeShippingThreshold)}
            onChange={(v) => onChange({ ...settings, freeShippingThreshold: Number(v) || 0 })}
          />
          <AdminField
            label="Flat Shipping Fee (₹)"
            type="number"
            value={String(settings.flatShippingFee)}
            onChange={(v) => onChange({ ...settings, flatShippingFee: Number(v) || 0 })}
          />
          <AdminField
            label="COD Extra Fee (₹)"
            type="number"
            value={String(settings.codFee)}
            onChange={(v) => onChange({ ...settings, codFee: Number(v) || 0 })}
          />
        </div>
        <AdminField
          label="COD Checkout Note"
          value={settings.codAdvanceNote}
          onChange={(codAdvanceNote) => onChange({ ...settings, codAdvanceNote })}
        />
      </section>

      {/* Contact & Footer */}
      <section className="border border-line bg-cream-50 p-6 space-y-4">
        <h3 className="font-serif text-2xl text-ink border-b border-line pb-2">
          Contact, WhatsApp &amp; Footer
        </h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <AdminField
            label="WhatsApp Number (with 91, digits only)"
            value={settings.whatsappNumber}
            onChange={(whatsappNumber) =>
              onChange({ ...settings, whatsappNumber: whatsappNumber.replace(/\D/g, '') })
            }
          />
          <AdminField
            label="Contact Email"
            value={settings.contactEmail}
            onChange={(contactEmail) => onChange({ ...settings, contactEmail })}
          />
          <AdminField
            label="Instagram Handle"
            value={settings.instagramHandle}
            onChange={(instagramHandle) => onChange({ ...settings, instagramHandle })}
          />
          <AdminField
            label="Instagram URL"
            value={settings.instagramUrl}
            onChange={(instagramUrl) => onChange({ ...settings, instagramUrl })}
          />
          <AdminField
            label="Cloudinary Cloud Name (optional reference)"
            value={settings.cloudinaryCloudName}
            onChange={(cloudinaryCloudName) => onChange({ ...settings, cloudinaryCloudName })}
          />
          <AdminField
            label="Studio Location"
            value={settings.studioLocation}
            onChange={(studioLocation) => onChange({ ...settings, studioLocation })}
          />
        </div>
        <AdminField
          label="Footer Tagline"
          value={settings.footerTagline}
          onChange={(footerTagline) => onChange({ ...settings, footerTagline })}
        />
        <AdminField
          label="Footer Copyright"
          value={settings.footerCopyright}
          onChange={(footerCopyright) => onChange({ ...settings, footerCopyright })}
        />
      </section>

      {/* Backup / Sync & Security */}
      <section className="border border-line bg-cream-50 p-6 space-y-5">
        <h3 className="font-serif text-2xl text-ink border-b border-line pb-2">
          Backup, SiteGround Sync &amp; Security
        </h3>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-2 border border-ink bg-cream-100 px-4 py-2.5 label-tracked text-ink hover:bg-ink hover:text-cream-50 transition-colors"
          >
            <Download className="h-3.5 w-3.5" /> Export Store JSON
          </button>
          <label className="cursor-pointer inline-flex items-center gap-2 border border-line bg-cream-50 px-4 py-2.5 label-tracked text-ink hover:border-ink transition-colors">
            <Upload className="h-3.5 w-3.5" /> Import Store JSON
            <input type="file" accept="application/json" onChange={handleImport} className="hidden" />
          </label>
          <button
            type="button"
            onClick={() => {
              if (window.confirm('Reset store content back to default starter template?')) {
                onResetDefaults();
              }
            }}
            className="inline-flex items-center gap-2 border border-line bg-blush-50 px-4 py-2.5 label-tracked text-ink-soft hover:border-ink"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset Defaults
          </button>
        </div>

        <div className="border-t border-line pt-4 text-xs leading-relaxed text-ink-muted space-y-1">
          <p>
            Authentication is validated strictly server-side — no password is stored inside the storefront
            or admin frontend code.
          </p>
          <p>
            • On <strong>SiteGround</strong>: update <code>ADMIN_PASSWORD_HASH</code> in{' '}
            <code>api/config.php</code> (using PHP <code>password_hash()</code>).
          </p>
          <p>
            • On <strong>Local Dev API</strong>: set the <code>ADMIN_PASSWORD</code> environment variable
            when running <code>local-api-server.mjs</code>.
          </p>
        </div>
      </section>
    </div>
  );
}
