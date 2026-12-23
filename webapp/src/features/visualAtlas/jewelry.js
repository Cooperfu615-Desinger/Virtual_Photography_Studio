import pictures from '../../data/jewelryThumbnails.json' with {type:'json'};

// Styles without a picture (retired or custom) keep their name and shared image.
export const withPicture = item => item && Object.hasOwn(pictures, item.id)
  ? { ...item, image:'jewelry/'+pictures[item.id] } : item;
