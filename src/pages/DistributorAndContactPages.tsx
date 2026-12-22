import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle2, Mail, MapPin, Phone } from 'lucide-react';
import { useI18n } from '@/src/context/I18nContext';
import { useStore } from '@/src/context/StoreContext';
import { useSeoMeta } from '@/src/lib/seo';
import { pickLang } from '@/src/lib/utils';
import { trackEvent } from '@/src/lib/adapters';

const distributorSchema = z.object({
  fullName: z.string().min(2, 'Vui lòng nhập họ và tên'),
  companyName: z.string().min(2, 'Vui lòng nhập tên doanh nghiệp / cửa hàng'),
  phone: z.string().min(8, 'Số điện thoại không hợp lệ'),
  email: z.string().email('Email không hợp lệ'),
  region: z.string().min(2, 'Vui lòng chọn khu vực'),
  businessType: z.string().min(2, 'Vui lòng chọn loại hình'),
  storeCount: z.number().min(0, 'Số lượng điểm bán không hợp lệ'),
  interestedProducts: z.string().min(2, 'Vui lòng nhập nhóm sản phẩm quan tâm'),
  purchaseVolume: z.string().min(2, 'Vui lòng nêu nhu cầu nhập hàng dự kiến'),
  message: z.string().optional(),
  consentPrivacy: z.literal(true, { message: 'Vui lòng đồng ý chính sách bảo mật dữ liệu' }),
});

type DistributorFormValues = z.infer<typeof distributorSchema>;

export const DistributorsPage: React.FC = () => {
  const { addDistributorLead, brandSettings } = useStore();
  const { lang } = useI18n();
  const [submitted, setSubmitted] = useState(false);

  useSeoMeta({
    title: `${lang === 'vi' ? 'Đại lý & nhà phân phối' : 'Distributors & B2B'} | ${brandSettings.brandName}`,
    description: lang === 'vi' ? 'Đăng ký hợp tác đại lý, nhà phân phối, nhà thuốc và quà tặng doanh nghiệp.' : 'Wholesale, pharmacy, and corporate gifting partnership inquiries.',
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<DistributorFormValues>({
    resolver: zodResolver(distributorSchema),
    defaultValues: { storeCount: 1, region: 'TP. Hồ Chí Minh', businessType: 'Đại lý' },
  });

  const onSubmit = (values: DistributorFormValues) => {
    addDistributorLead({
      fullName: values.fullName,
      companyName: values.companyName,
      phone: values.phone,
      email: values.email,
      region: values.region,
      businessType: values.businessType,
      storeCount: values.storeCount,
      interestedProducts: values.interestedProducts,
      purchaseVolume: values.purchaseVolume,
      message: values.message || '',
      consentPrivacy: true,
    });
    trackEvent('distributor_registration', { region: values.region, businessType: values.businessType });
    setSubmitted(true);
    reset();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <div className="lg:col-span-5 space-y-6">
          <p className="text-xs font-medium text-[#74877A]">
            {lang === 'vi' ? 'Hợp tác phân phối & B2B' : 'Wholesale & partnerships'}
          </p>
          <h1 className="font-display text-4xl sm:text-5xl text-[#142C24] leading-tight">
            {lang === 'vi' ? 'Tuyển đại lý & nhà phân phối' : 'Become a distribution partner'}
          </h1>
          <p className="text-sm text-[#4A584F] leading-relaxed">
            {lang === 'vi'
              ? 'Chúng tôi hợp tác minh bạch với nhà phân phối, đại lý, nhà thuốc, cửa hàng thực phẩm chức năng, cửa hàng quà tặng, doanh nghiệp và cộng tác viên bán hàng theo mô hình thương mại truyền thống — không xây dựng mô hình đa cấp.'
              : 'We partner directly with distributors, retailers, pharmacies, gift boutiques, and corporate teams through transparent wholesale agreements.'}
          </p>
          <div className="space-y-3 pt-4 border-t border-[#203C30]/12 text-sm text-[#333333]">
            {[
              'Nhà phân phối khu vực & đại lý bán lẻ',
              'Hệ thống nhà thuốc & cửa hàng thực phẩm chức năng',
              'Cửa hàng quà tặng cao cấp & đơn vị B2B',
              'Hỗ trợ tài liệu thông tin sản phẩm & hóa đơn VAT',
            ].map((item, i) => (
              <div key={i} className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#203C30] shrink-0 mt-0.5" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border border-[#203C30]/12 p-6 sm:p-10">
          {submitted ? (
            <div className="py-12 text-center space-y-4">
              <CheckCircle2 className="w-10 h-10 text-[#203C30] mx-auto" />
              <h2 className="font-display text-3xl text-[#142C24]">
                {lang === 'vi' ? 'Đã tiếp nhận hồ sơ đăng ký' : 'Application received'}
              </h2>
              <p className="text-sm text-[#4A584F] max-w-md mx-auto leading-relaxed">
                {lang === 'vi'
                  ? 'Hồ sơ của bạn đã được lưu vào danh sách Đại lý trong Admin (Chế độ Demo). Bộ phận kinh doanh sẽ phản hồi theo thông tin liên hệ đã cung cấp.'
                  : 'Your inquiry has been logged inside Admin → Distributors (Demo Mode).'}
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="px-6 py-2.5 bg-[#203C30] text-[#F8F5EC] text-sm font-medium"
              >
                {lang === 'vi' ? 'Gửi hồ sơ khác' : 'Submit another inquiry'}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <h2 className="font-display text-3xl text-[#142C24] mb-2">
                {lang === 'vi' ? 'Thông tin đăng ký hợp tác' : 'Partnership registration'}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#142C24] mb-1">Họ và tên *</label>
                  <input {...register('fullName')} className="w-full px-3.5 py-2.5 border border-[#203C30]/20 text-sm" />
                  {errors.fullName && <p className="text-xs text-[#9B2C2C] mt-1">{errors.fullName.message}</p>}
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#142C24] mb-1">Tên doanh nghiệp *</label>
                  <input {...register('companyName')} className="w-full px-3.5 py-2.5 border border-[#203C30]/20 text-sm" />
                  {errors.companyName && <p className="text-xs text-[#9B2C2C] mt-1">{errors.companyName.message}</p>}
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#142C24] mb-1">Số điện thoại *</label>
                  <input {...register('phone')} className="w-full px-3.5 py-2.5 border border-[#203C30]/20 text-sm" />
                  {errors.phone && <p className="text-xs text-[#9B2C2C] mt-1">{errors.phone.message}</p>}
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#142C24] mb-1">Email *</label>
                  <input {...register('email')} type="email" className="w-full px-3.5 py-2.5 border border-[#203C30]/20 text-sm" />
                  {errors.email && <p className="text-xs text-[#9B2C2C] mt-1">{errors.email.message}</p>}
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#142C24] mb-1">Khu vực *</label>
                  <select {...register('region')} className="w-full px-3.5 py-2.5 border border-[#203C30]/20 text-sm bg-white">
                    <option value="TP. Hồ Chí Minh">TP. Hồ Chí Minh</option>
                    <option value="Hà Nội">Hà Nội</option>
                    <option value="Đà Nẵng">Đà Nẵng</option>
                    <option value="Miền Bắc (khác)">Miền Bắc (khác)</option>
                    <option value="Miền Trung (khác)">Miền Trung (khác)</option>
                    <option value="Miền Nam (khác)">Miền Nam (khác)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#142C24] mb-1">Loại hình kinh doanh *</label>
                  <select {...register('businessType')} className="w-full px-3.5 py-2.5 border border-[#203C30]/20 text-sm bg-white">
                    <option value="Nhà phân phối">Nhà phân phối</option>
                    <option value="Đại lý">Đại lý</option>
                    <option value="Nhà thuốc">Nhà thuốc</option>
                    <option value="Cửa hàng thực phẩm chức năng">Cửa hàng thực phẩm chức năng</option>
                    <option value="Cửa hàng quà tặng">Cửa hàng quà tặng</option>
                    <option value="Doanh nghiệp">Doanh nghiệp</option>
                    <option value="Cộng tác viên bán hàng">Cộng tác viên bán hàng</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#142C24] mb-1">Số lượng điểm bán</label>
                  <input {...register('storeCount', { valueAsNumber: true })} type="number" min={0} className="w-full px-3.5 py-2.5 border border-[#203C30]/20 text-sm tabular-nums" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#142C24] mb-1">Nhu cầu nhập hàng dự kiến *</label>
                  <input {...register('purchaseVolume')} placeholder="VD: 50–100 triệu/tháng" className="w-full px-3.5 py-2.5 border border-[#203C30]/20 text-sm" />
                  {errors.purchaseVolume && <p className="text-xs text-[#9B2C2C] mt-1">{errors.purchaseVolume.message}</p>}
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#142C24] mb-1">Sản phẩm quan tâm *</label>
                <input {...register('interestedProducts')} placeholder="VD: Cao hồng sâm, Hộp quà Tết doanh nghiệp" className="w-full px-3.5 py-2.5 border border-[#203C30]/20 text-sm" />
                {errors.interestedProducts && <p className="text-xs text-[#9B2C2C] mt-1">{errors.interestedProducts.message}</p>}
              </div>
              <div>
                <label className="block text-xs font-medium text-[#142C24] mb-1">Nội dung trao đổi</label>
                <textarea {...register('message')} rows={3} className="w-full px-3.5 py-2.5 border border-[#203C30]/20 text-sm" />
              </div>
              <label className="flex items-start gap-2.5 text-xs text-[#4A584F] cursor-pointer">
                <input type="checkbox" {...register('consentPrivacy')} className="mt-0.5 accent-[#203C30]" />
                <span>Tôi đồng ý cho doanh nghiệp lưu trữ thông tin liên hệ này để tư vấn hợp tác theo Chính sách bảo mật.</span>
              </label>
              {errors.consentPrivacy && <p className="text-xs text-[#9B2C2C]">{errors.consentPrivacy.message}</p>}
              <button type="submit" className="w-full py-3 bg-[#203C30] text-[#F8F5EC] text-sm font-semibold hover:bg-[#142C24] transition-colors">
                {lang === 'vi' ? 'Gửi đăng ký đại lý' : 'Submit application'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

const contactSchema = z.object({
  fullName: z.string().min(2, 'Vui lòng nhập họ tên'),
  phone: z.string().min(8, 'Số điện thoại không hợp lệ'),
  email: z.string().email('Email không hợp lệ'),
  subject: z.string().min(2, 'Vui lòng nhập tiêu đề'),
  message: z.string().min(10, 'Nội dung cần tối thiểu 10 ký tự'),
});

export const ContactPage: React.FC = () => {
  const { brandSettings, addContactMessage } = useStore();
  const { lang } = useI18n();
  const [sent, setSent] = useState(false);

  useSeoMeta({
    title: `${lang === 'vi' ? 'Liên hệ' : 'Contact'} | ${brandSettings.brandName}`,
    description: lang === 'vi' ? 'Liên hệ tư vấn sản phẩm, quà tặng doanh nghiệp và hỗ trợ đơn hàng.' : 'Contact us for product inquiries, gifting, or order support.',
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<z.infer<typeof contactSchema>>({
    resolver: zodResolver(contactSchema),
  });

  const onSubmit = (data: z.infer<typeof contactSchema>) => {
    addContactMessage(data);
    trackEvent('contact', { subject: data.subject });
    setSent(true);
    reset();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-12">
      <div className="lg:col-span-5 space-y-6">
        <h1 className="font-display text-4xl sm:text-5xl text-[#142C24]">
          {lang === 'vi' ? 'Liên hệ với chúng tôi' : 'Get in touch'}
        </h1>
        <p className="text-sm text-[#4A584F] leading-relaxed">
          {brandSettings.legalName}
        </p>
        <div className="space-y-4 text-sm text-[#252525] pt-4 border-t border-[#203C30]/12">
          <p className="flex items-start gap-3">
            <MapPin className="w-4 h-4 text-[#203C30] shrink-0 mt-0.5" />
            <span>{brandSettings.address}</span>
          </p>
          <p className="flex items-center gap-3 tabular-nums">
            <Phone className="w-4 h-4 text-[#203C30] shrink-0" />
            <span>Hotline: {brandSettings.hotline}</span>
          </p>
          <p className="flex items-center gap-3">
            <Mail className="w-4 h-4 text-[#203C30] shrink-0" />
            <span>{brandSettings.email}</span>
          </p>
        </div>
      </div>

      <div className="lg:col-span-7 bg-white border border-[#203C30]/12 p-6 sm:p-10">
        {sent ? (
          <div className="py-10 text-center space-y-3">
            <CheckCircle2 className="w-9 h-9 text-[#203C30] mx-auto" />
            <h2 className="font-display text-3xl text-[#142C24]">Đã gửi liên hệ</h2>
            <p className="text-sm text-[#555555]">Thông tin của bạn đã được lưu trữ trong hệ thống Demo.</p>
            <button type="button" onClick={() => setSent(false)} className="px-5 py-2.5 bg-[#203C30] text-[#F8F5EC] text-sm">
              Gửi lời nhắn mới
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <h2 className="font-display text-3xl text-[#142C24] mb-2">Gửi yêu cầu tư vấn</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium mb-1">Họ và tên *</label>
                <input {...register('fullName')} className="w-full px-3.5 py-2.5 border border-[#203C30]/20 text-sm" />
                {errors.fullName && <p className="text-xs text-[#9B2C2C] mt-1">{errors.fullName.message}</p>}
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Số điện thoại *</label>
                <input {...register('phone')} className="w-full px-3.5 py-2.5 border border-[#203C30]/20 text-sm" />
                {errors.phone && <p className="text-xs text-[#9B2C2C] mt-1">{errors.phone.message}</p>}
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Email *</label>
              <input {...register('email')} type="email" className="w-full px-3.5 py-2.5 border border-[#203C30]/20 text-sm" />
              {errors.email && <p className="text-xs text-[#9B2C2C] mt-1">{errors.email.message}</p>}
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Chủ đề *</label>
              <input {...register('subject')} className="w-full px-3.5 py-2.5 border border-[#203C30]/20 text-sm" />
              {errors.subject && <p className="text-xs text-[#9B2C2C] mt-1">{errors.subject.message}</p>}
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Nội dung *</label>
              <textarea {...register('message')} rows={4} className="w-full px-3.5 py-2.5 border border-[#203C30]/20 text-sm" />
              {errors.message && <p className="text-xs text-[#9B2C2C] mt-1">{errors.message.message}</p>}
            </div>
            <button type="submit" className="w-full py-3 bg-[#203C30] text-[#F8F5EC] text-sm font-semibold hover:bg-[#142C24]">
              Gửi liên hệ
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export const PolicyPage: React.FC<{ slug: string }> = ({ slug }) => {
  const { staticPages, brandSettings } = useStore();
  const { lang } = useI18n();
  const page = staticPages.find((p) => p.slug === slug);

  useSeoMeta({
    title: page ? `${pickLang(page.title, lang)} | ${brandSettings.brandName}` : brandSettings.seoTitle,
    description: page ? pickLang(page.summary, lang) : brandSettings.seoDescription,
  });

  if (!page) return null;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      <h1 className="font-display text-4xl sm:text-5xl text-[#142C24] mb-4">
        {pickLang(page.title, lang)}
      </h1>
      <p className="text-base text-[#4A584F] mb-6">{pickLang(page.summary, lang)}</p>
      {page.pendingLegalReview && (
        <p className="bg-[#EFEADF] border border-[#C8A96B]/50 p-4 text-xs text-[#142C24] mb-8">
          {lang === 'vi'
            ? 'Lưu ý: Nội dung pháp lý mẫu này cần được doanh nghiệp xác minh cùng bộ phận pháp chế trước khi thương mại hóa chính thức.'
            : 'Notice: This template policy must be verified by legal counsel before commercial launch.'}
        </p>
      )}
      <div className="bg-white border border-[#203C30]/12 p-6 sm:p-10 text-[15px] leading-[1.8] text-[#2B332E] whitespace-pre-line">
        {pickLang(page.body, lang)}
      </div>
      <p className="text-xs text-[#74877A] mt-5">
        {lang === 'vi' ? 'Cập nhật gần nhất: ' : 'Last updated: '}
        {page.updatedAt}
      </p>
    </div>
  );
};
