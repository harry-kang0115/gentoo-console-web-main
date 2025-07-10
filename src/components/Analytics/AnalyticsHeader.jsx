import DateRangePicker from '../Units/DateRangePicker';
import { DropdownCheckbox } from '../Units/Dropdown';
import TextFilter from './TextFilter';
import anlStyle from '../../style/analytics.module.scss';

const AnalyticsHeader = (props) => {
  const {
    startDate,
    endDate,
    setStartDate,
    setEndDate,
    FILTER_OPTIONS,
    filterValues,
    setFilterValues,
    selectedFilterOptions,
    setSelectedFilterOptions,
    inputValue,
    handleInputChange,
    handleDownload,
    t,
  } = props;
  return (
    <section className={anlStyle.Analytics__ControlPanel}>
      <div style={{ display: 'flex', width: '100%', gap: '24px' }}>
        <div>
          <p className='h6 fc-gray-600'>{t('analytics.dateSetting')}</p>
          <div className='spacing-8' />
          <DateRangePicker
            startDate={startDate}
            endDate={endDate}
            setStartDate={setStartDate}
            setEndDate={setEndDate}
            hasMaxRange={true}
          />
        </div>
        <div className={anlStyle.Analytics__Conversion}>
          <p className='h6 fc-gray-600'>{t('analytics.chatSessionFilter')}</p>
          <div className='spacing-8' />
          <DropdownCheckbox
            options={FILTER_OPTIONS}
            optionValues={filterValues}
            setOptionValues={setFilterValues}
            selectedChannels={selectedFilterOptions}
            setSelectedChannels={setSelectedFilterOptions}
          />
        </div>
        <div style={{ width: '280px' }}>
          <p className='h6 fc-gray-600'>{t('analytics.searchInput')}</p>
          <div className='spacing-8' />
          <div style={{ position: 'relative', alignItems: 'center' }}>
            <TextFilter value={inputValue} onChange={handleInputChange} style={{ width: '100%' }} />
            <img
              src='/img/units/magnifying-glass.png'
              width={18}
              height={18}
              style={{ position: 'absolute', right: '48px', top: '12px' }}
              alt='magnifying-glass'
            />
          </div>
        </div>
      </div>
      <div className={anlStyle.Analytics__ControlPanel__DownloadCta} onClick={handleDownload}>
        <p className='h10 fc-gray-700 w-fit-content'>{t('analytics.downloadData')}</p>
        <div className='spacing-4' />
        <img src='/img/units/icon-download.png' width={20} height={20} alt='icon-download' />
      </div>
    </section>
  );
};

export default AnalyticsHeader;
