import { asset } from '../config';
// Brand logo (supplied artwork). onBlue = light wordmark for the dark masthead.
export default function Logo({ onBlue, onYellow, small }) {
  const f = onBlue ? 'logo.png' : onYellow ? 'logo-on-yellow.png' : 'logo-dark.png';
  return (
    <span translate="no" className={`logo notranslate ${onBlue ? 'on-blue' : ''} ${small ? 'small' : ''}`}>
      <img src={asset(`/brand/s/${f}`)} srcSet={`${asset(`/brand/s/${f}`)} 340w, ${asset(`/brand/${f}`)} 720w`} sizes="110px" alt="Decibel-114" width="168" height="48" />
    </span>
  );
}
