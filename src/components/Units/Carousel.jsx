import { useTranslation } from 'react-i18next';
import crsStyle from '../../style/units.module.css';

export const Carousel = (props) => {
  const { type } = props;
  const mapArr = new Array(type === 'horizontal' ? 3 : 1).fill(0);
  return (
    <div className={crsStyle.Carousel__Container}>
      {type === 'single' ? (
        <CarouselSingle />
      ) : type === 'carousel-horizontal' ? (
        <CarouselListHorizontal />
      ) : type === 'carousel-vertical' ? (
        <CarouselListVertical />
      ) : (
        <CarouselSingle />
      )}
    </div>
  );
};

export const CarouselSingle = () => {
  const { t } = useTranslation();
  return (
    <div className={crsStyle.Carousel__Wrap}>
      <div className={crsStyle.Carousel__ImageWrap}>
        <img
          src='/img/units/carousel-single-image.png'
          width='100%'
          height='100%'
          alt='carousel-single-image'
        />
      </div>
      <div className='spacing-16' />
      <div className={crsStyle.Carousel__ContentsWrap}>
        <div className='spacing-20' />
        <p className='h10 fc-gray-800'>{t('preview.carousel.single.title')}</p>
        <div style={{ height: '5px' }} />
        <div style={{ display: 'flex' }}>
          <span className='h8 fc-warning'>{t('preview.carousel.single.discount')}</span>
          <div className='spacing-2' />
          <span className='h8 fc-gray-800'>{t('preview.carousel.single.price')}</span>
        </div>
        <div className='spacing-4' />
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <img
            src='/img/units/carousel-star-gray.png'
            width={14}
            height={14}
            alt='carousel-star-gray'
          />
          <div className='spacing-2' />
          <span className='h13 fc-gray-500'>{t('preview.carousel.single.rating')}</span>
          <div className='spacing-4' />
          <span className='h13 fc-gray-500'>{t('preview.carousel.single.review')}</span>
        </div>
        <div className='spacing-4' />
        <div className={crsStyle.Carousel__SingleButton}>
          <p className='h12 fc-gray-600'>{t('preview.carousel.single.viewMore')}</p>
        </div>
      </div>
    </div>
  );
};

export const CarouselListHorizontal = () => {
  const { t } = useTranslation();
  return (
    <div className={crsStyle.Carousel__Horizontal__Wrap}>
      <div className={crsStyle.Carousel__Horizontal__ItemWrap}>
        <div className={crsStyle.Carousel__Horizontal__ImageWrap}>
          <img
            src='/img/units/carousel-list-image1.png'
            width={34}
            height={34}
            alt='carousel-list-image1'
          />
        </div>
        <div className='spacing-12' />
        <div>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <p className='h13 fc-gray-800'>{t('preview.carousel.list.title1')}</p>
          </div>
          <div className='spacing-4' />
          <div style={{ display: 'flex' }}>
            <span className='h12 fc-warning'>{t('preview.carousel.list.discount1')}</span>
            <div className='spacing-2' />
            <span className='h12 fc-gray-800'>{t('preview.carousel.list.price1')}</span>
            <div className='spacing-8' />
            <img
              src='/img/units/carousel-star-gray.png'
              width={14}
              height={14}
              alt='carousel-star-gray'
            />
            <div className='spacing-2' />
            <span className='h13 fc-gray-500'>{t('preview.carousel.list.rating1')}</span>
            <div className='spacing-4' />
            <span className='h13 fc-gray-500'>{t('preview.carousel.list.review1')}</span>
          </div>
        </div>
      </div>
      <div className={crsStyle.Carousel__Horizontal__ItemWrap}>
        <div className={crsStyle.Carousel__Horizontal__ImageWrap}>
          <img
            src='/img/units/carousel-list-image2.png'
            width={34}
            height={34}
            alt='carousel-list-image2'
          />
        </div>
        <div className='spacing-12' />
        <div>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <p className='h13 fc-gray-800'>{t('preview.carousel.list.title2')}</p>
          </div>
          <div className='spacing-4' />
          <div style={{ display: 'flex' }}>
            <span className='h12 fc-gray-800'>{t('preview.carousel.list.price2')}</span>
            <div className='spacing-8' />
            <img
              src='/img/units/carousel-star-gray.png'
              width={14}
              height={14}
              alt='carousel-star-gray'
            />
            <div className='spacing-2' />
            <span className='h13 fc-gray-500'>{t('preview.carousel.list.rating2')}</span>
            <div className='spacing-4' />
            <span className='h13 fc-gray-500'>{t('preview.carousel.list.review2')}</span>
          </div>
        </div>
      </div>
      <div className={crsStyle.Carousel__Horizontal__ItemWrap}>
        <div className={crsStyle.Carousel__Horizontal__ImageWrap}>
          <img
            src='/img/units/carousel-list-image3.png'
            width={34}
            height={34}
            alt='carousel-list-image3'
          />
        </div>
        <div className='spacing-12' />
        <div>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <p className='h13 fc-gray-800'>{t('preview.carousel.list.title3')}</p>
          </div>
          <div className='spacing-4' />
          <div style={{ display: 'flex' }}>
            <span className='h12 fc-warning'>{t('preview.carousel.list.discount3')}</span>
            <div className='spacing-2' />
            <span className='h12 fc-gray-800'>{t('preview.carousel.list.price3')}</span>
            <div className='spacing-8' />
            <img
              src='/img/units/carousel-star-gray.png'
              width={14}
              height={14}
              alt='carousel-star-gray'
            />
            <div className='spacing-2' />
            <span className='h13 fc-gray-500'>{t('preview.carousel.list.rating3')}</span>
            <div className='spacing-4' />
            <span className='h13 fc-gray-500'>{t('preview.carousel.list.review3')}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export const CarouselListVertical = () => {
  const { t } = useTranslation();
  return (
    <div className={crsStyle.Carousel__Vertical__Wrap}>
      <div className={crsStyle.Carousel__Vertical__ItemWrap}>
        <div className={crsStyle.Carousel__Vertical__ImageWrap}>
          <img
            src='/img/units/carousel-list-image1-large.png'
            width={109}
            height={91}
            alt='carousel-list-image1-large'
          />
        </div>
        <div className='spacing-2' />
        <div className={crsStyle.Carousel__Vertical__ContentsWrap}>
          <div className={crsStyle.Carousel__Vertical__NameWrap}>
            <p className='h13 fc-gray-800'>
              {t('preview.carousel.list.title1')}
            </p>
          </div>
          <div className='spacing-2' />
          <div style={{ display: 'flex' }}>
            <span className='h12 fc-warning'>{t('preview.carousel.list.discount1')}</span>
            <div className='spacing-2' />
            <span className='h12 fc-gray-800'>{t('preview.carousel.list.price1')}</span>
          </div>
        </div>
      </div>
      <div className={crsStyle.Carousel__Vertical__ItemWrap}>
        <div className={crsStyle.Carousel__Vertical__ImageWrap}>
          <img
            src='/img/units/carousel-list-image2-large.png'
            width={109}
            height={91}
            alt='carousel-list-image2-large'
          />
        </div>
        <div className='spacing-2' />
        <div className={crsStyle.Carousel__Vertical__ContentsWrap}>
          <div className={crsStyle.Carousel__Vertical__NameWrap}>
            <p className='h13 fc-gray-800'>{t('preview.carousel.list.title2')}</p>
          </div>
          <div className='spacing-2' />
          <div style={{ display: 'flex' }}>
            <span className='h12 fc-gray-800'>{t('preview.carousel.list.price2')}</span>
          </div>
        </div>
      </div>
      <div className={crsStyle.Carousel__Vertical__ItemWrap}>
        <div className={crsStyle.Carousel__Vertical__ImageWrap}>
          <img
            src='/img/units/carousel-list-image3-large.png'
            width={109}
            height={91}
            alt='carousel-list-image3-large'
          />
        </div>
        <div className='spacing-2' />
        <div className={crsStyle.Carousel__Vertical__ContentsWrap}>
          <div className={crsStyle.Carousel__Vertical__NameWrap}>
            <p className='h13 fc-gray-800'>{t('preview.carousel.list.title3')}</p>
          </div>
          <div className='spacing-2' />
          <div style={{ display: 'flex' }}>
            <span className='h12 fc-warning'>{t('preview.carousel.list.discount3')}</span>
            <div className='spacing-2' />
            <span className='h12 fc-gray-800'>{t('preview.carousel.list.price3')}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
