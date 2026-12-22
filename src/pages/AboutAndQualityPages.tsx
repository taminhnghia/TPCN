import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, FileCheck2, ShieldAlert } from 'lucide-react';
import { useI18n } from '@/src/context/I18nContext';
import { useStore } from '@/src/context/StoreContext';
import { useSeoMeta } from '@/src/lib/seo';
import { formatDate, pickLang } from '@/src/lib/utils';
import { SafeImage } from '@/src/components/ui/SafeImage';
import { ASSETS } from '@/src/data/seedData';

export const AboutPage: React.FC = () => {
  const { brandSettings } = useStore();
  const { lang } = useI18n();

  useSeoMeta({
    title: `${lang === 'vi' ? 'Giới thiệu doanh nghiệp' : 'About us'} | ${brandSettings.brandName}`,
    description: pickLang(brandSettings.slogan, lang),
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6 space-y-5">
          <p className="text-xs font-medium text-[#74877A]">
            {lang === 'vi' ? 'Giới thiệu doanh nghiệp' : 'Corporate profile'}
          </p>
          <h1 className="font-display text-4xl sm:text-5xl text-[#142C24] leading-tight">
            {brandSettings.brandName}
          </h1>
          <p className="text-base text-[#4A584F] leading-relaxed">
            {lang === 'vi'
              ? 'Website được xây dựng làm nền tảng thương hiệu và thương mại điện tử cho doanh nghiệp hoạt động trong lĩnh vực cao sâm, nhân sâm, cao thảo dược và thực phẩm bảo vệ sức khỏe.'
              : 'Built as a calm, credible digital flagship for botanical ginseng extracts, herbal concentrates, and corporate gifting.'}
          </p>
          <p className="text-sm text-[#616D65] leading-relaxed">
            {brandSettings.legalName} · MST: {brandSettings.taxCode}
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link to="/shop" className="px-6 py-3 bg-[#203C30] text-[#F8F5EC] text-sm font-medium hover:bg-[#142C24]">
              {lang === 'vi' ? 'Xem sản phẩm' : 'Explore catalog'}
            </Link>
            <Link to="/distributors" className="px-6 py-3 border border-[#203C30]/25 text-[#142C24] text-sm font-medium hover:bg-white">
              {lang === 'vi' ? 'Hợp tác đại lý' : 'Partner inquiry'}
            </Link>
          </div>
        </div>
        <div className="lg:col-span-6">
          <SafeImage src={ASSETS.heroExtract} alt={brandSettings.brandName} aspectClass="aspect-[16/10]" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 border-t border-[#203C30]/12 pt-12">
        {[
          {
            num: '01.',
            title: lang === 'vi' ? 'Sứ mệnh' : 'Mission',
            text: lang === 'vi'
              ? 'Cung cấp thông tin sản phẩm rõ ràng, dễ hiểu và đáng tin cậy để người tiêu dùng Việt Nam lựa chọn thực phẩm thảo dược phù hợp.'
              : 'Provide clear, responsible product guidance so families can choose herbal foods with confidence.',
          },
          {
            num: '02.',
            title: lang === 'vi' ? 'Nguyên tắc vận hành' : 'Operating principles',
            text: lang === 'vi'
              ? 'Không quảng cáo sai sự thật, không phóng đại công dụng điều trị và chỉ xuất bản chứng nhận khi có hồ sơ đã xác minh.'
              : 'Zero unverified health claims, transparent labeling, and admin-verified quality disclosures.',
          },
          {
            num: '03.',
            title: lang === 'vi' ? 'Tầm nhìn phân phối' : 'Distribution vision',
            text: lang === 'vi'
              ? 'Phát triển mạng lưới showroom, nhà thuốc, cửa hàng quà tặng và kênh khách hàng doanh nghiệp bền vững.'
              : 'Build durable partnerships across showrooms, pharmacies, and corporate gifting buyers.',
          },
        ].map((item) => (
          <div key={item.num} className="bg-white border border-[#203C30]/12 p-7">
            <span className="font-mono text-xs text-[#C8A96B]">{item.num}</span>
            <h2 className="font-display text-2xl text-[#142C24] mt-2 mb-3">{item.title}</h2>
            <p className="text-sm text-[#4A584F] leading-relaxed">{item.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export const QualityPage: React.FC = () => {
  const { qualityDocuments, brandSettings } = useStore();
  const { lang } = useI18n();

  const verifiedDocs = qualityDocuments.filter((d) => d.verifiedByAdmin);

  useSeoMeta({
    title: `${lang === 'vi' ? 'Chất lượng & chứng nhận' : 'Quality & compliance'} | ${brandSettings.brandName}`,
    description: lang === 'vi'
      ? 'Quy trình quản trị chất lượng, kiểm duyệt nội dung và hồ sơ công khai đã xác minh.'
      : 'Quality governance and admin-verified documentation portal.',
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-12">
      <div className="max-w-3xl">
        <p className="text-xs font-medium text-[#74877A] mb-2">
          {lang === 'vi' ? 'Minh bạch & tuân thủ' : 'Transparency & compliance'}
        </p>
        <h1 className="font-display text-4xl sm:text-5xl text-[#142C24] mb-4">
          {lang === 'vi' ? 'Chất lượng & chứng nhận' : 'Quality & certifications'}
        </h1>
        <p className="text-base text-[#4A584F] leading-relaxed">
          {lang === 'vi'
            ? 'Trang này chỉ hiển thị các hồ sơ đã được Quản trị viên xác minh và bật phê duyệt công khai. Các tài liệu mẫu chưa có dấu xác nhận thực tế sẽ được ẩn hoàn toàn khỏi khu vực chứng nhận thương mại.'
            : 'Only documents approved by administrators are listed publicly. Pending placeholder records remain hidden.'}
        </p>
      </div>

      <div className="bg-[#EFEADF] border border-[#C8A96B]/50 p-5 flex items-start gap-3 text-sm text-[#142C24]">
        <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5 text-[#203C30]" />
        <p>
          {lang === 'vi'
            ? 'Lưu ý Chế độ Demo: Doanh nghiệp cần tải lên hồ sơ công bố, phiếu kiểm nghiệm và giấy xác nhận quảng cáo thật trong Admin → Hồ sơ chất lượng trước khi vận hành chính thức.'
            : 'Demo Mode notice: Upload authentic disclosure dossiers, test reports, and ad approvals in Admin → Quality Documents prior to launch.'}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
        {[
          { step: '01', title: lang === 'vi' ? 'Sàng lọc nguyên liệu' : 'Raw material review', desc: lang === 'vi' ? 'Kiểm tra chứng từ nguồn gốc và cảm quan đầu vào.' : 'Verify supplier documents and sensory checks.' },
          { step: '02', title: lang === 'vi' ? 'Kiểm nghiệm định kỳ' : 'Batch testing', desc: lang === 'vi' ? 'Lưu trữ phiếu phân tích an toàn thực phẩm theo lô.' : 'Store accredited food-safety lab reports.' },
          { step: '03', title: lang === 'vi' ? 'Đóng gói & bảo quản' : 'Packaging & storage', desc: lang === 'vi' ? 'Bao bì tối màu kín khí, ghi nhãn tiếng Việt đầy đủ.' : 'UV-shielding vessels with complete local labeling.' },
          { step: '04', title: lang === 'vi' ? 'Phê duyệt công bố' : 'Admin verification', desc: lang === 'vi' ? 'Chỉ chứng nhận đã duyệt mới hiển thị tại đây.' : 'Only approved records publish to this page.' },
        ].map((item) => (
          <div key={item.step} className="bg-white border border-[#203C30]/12 p-6">
            <span className="font-mono text-xs text-[#C8A96B]">{item.step}.</span>
            <h2 className="text-base font-semibold text-[#142C24] mt-2 mb-2">{item.title}</h2>
            <p className="text-xs text-[#616D65] leading-relaxed">{item.desc}</p>
          </div>
        ))}
      </div>

      <div>
        <h2 className="font-display text-3xl text-[#142C24] mb-6">
          {lang === 'vi' ? 'Hồ sơ đã được quản trị viên phê duyệt' : 'Admin-approved records'}
        </h2>
        {verifiedDocs.length === 0 ? (
          <div className="bg-white border border-[#203C30]/12 p-10 text-center text-sm text-[#616D65]">
            {lang === 'vi'
              ? 'Hiện chưa có chứng nhận nào được phê duyệt công khai.'
              : 'No approved certificates are currently published.'}
          </div>
        ) : (
          <div className="space-y-3">
            {verifiedDocs.map((doc) => (
              <div key={doc.id} className="bg-white border border-[#203C30]/12 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-4">
                  <FileCheck2 className="w-5 h-5 text-[#203C30] shrink-0 mt-0.5" />
                  <div>
                    <div className="flex items-center gap-2 text-xs text-[#74877A] font-mono mb-1">
                      <span>{doc.code}</span>
                      <span>·</span>
                      <span>{formatDate(doc.issueDate, lang)}</span>
                      {doc.isDemoPlaceholder && (
                        <>
                          <span>·</span>
                          <span className="font-sans text-[#8A5A1A]">Mẫu Demo</span>
                        </>
                      )}
                    </div>
                    <h3 className="text-base font-semibold text-[#142C24]">{pickLang(doc.title, lang)}</h3>
                    <p className="text-xs text-[#616D65] mt-1">{pickLang(doc.notes, lang)}</p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#203C30] shrink-0">
                  <CheckCircle2 className="w-4 h-4" />
                  {lang === 'vi' ? 'Đã duyệt hiển thị' : 'Approved'}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export const IngredientsPage: React.FC = () => {
  const { ingredients, products, brandSettings } = useStore();
  const { lang } = useI18n();

  useSeoMeta({
    title: `${lang === 'vi' ? 'Thư viện nguyên liệu' : 'Ingredient library'} | ${brandSettings.brandName}`,
    description: lang === 'vi'
      ? 'Tra cứu thông tin khoa học cơ bản, đặc tính cảm quan và sản phẩm chứa từng nguyên liệu.'
      : 'Explore botanical summaries, sourcing notes, and linked products.',
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-12">
      <div className="max-w-3xl">
        <p className="text-xs font-medium text-[#74877A] mb-2">
          {lang === 'vi' ? 'Nguyên liệu chọn lọc' : 'Botanical index'}
        </p>
        <h1 className="font-display text-4xl sm:text-5xl text-[#142C24] mb-4">
          {lang === 'vi' ? 'Thư viện nguyên liệu' : 'Ingredient library'}
        </h1>
        <p className="text-base text-[#4A584F] leading-relaxed">
          {lang === 'vi'
            ? 'Tổng hợp thông tin minh họa về các loại sâm và thảo mộc sử dụng trong danh mục sản phẩm mẫu.'
            : 'An editorial overview of ginseng roots and botanicals featured across our sample collection.'}
        </p>
      </div>

      <div className="space-y-10">
        {ingredients.map((ing) => {
          const linkedProducts = products.filter((p) => p.ingredientIds.includes(ing.id) && p.status === 'published').slice(0, 3);
          return (
            <article
              key={ing.id}
              id={ing.slug}
              className="bg-white border border-[#203C30]/12 grid grid-cols-1 lg:grid-cols-12 overflow-hidden scroll-mt-24"
            >
              <div className="lg:col-span-5">
                <SafeImage src={ing.imageUrl} alt={pickLang(ing.name, lang)} aspectClass="aspect-[4/3] lg:aspect-auto lg:h-full" />
              </div>
              <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-4">
                <div>
                  <p className="text-xs italic text-[#74877A] mb-1">
                    {ing.scientificName} · {ing.origin}
                  </p>
                  <h2 className="font-display text-3xl text-[#142C24] mb-3">{pickLang(ing.name, lang)}</h2>
                  <p className="text-sm text-[#4A584F] leading-relaxed mb-3">{pickLang(ing.description, lang)}</p>
                  <p className="text-xs text-[#616D65] leading-relaxed mb-2">
                    <strong>{lang === 'vi' ? 'Ngữ cảnh sử dụng: ' : 'Usage context: '}</strong>
                    {pickLang(ing.usageContext, lang)}
                  </p>
                  <p className="text-xs text-[#8A5A1A] leading-relaxed">{pickLang(ing.sourcingNotes, lang)}</p>
                </div>

                {linkedProducts.length > 0 && (
                  <div className="pt-4 border-t border-[#203C30]/10">
                    <p className="text-xs font-semibold text-[#142C24] mb-2">
                      {lang === 'vi' ? 'Sản phẩm liên quan:' : 'Related products:'}
                    </p>
                    <div className="flex flex-wrap gap-x-5 gap-y-2">
                      {linkedProducts.map((p) => (
                        <Link
                          key={p.id}
                          to={`/products/${p.slug}`}
                          className="inline-flex items-center gap-1 text-xs font-medium text-[#203C30] hover:underline"
                        >
                          {pickLang(p.name, lang)}
                          <ArrowRight className="w-3 h-3" />
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
