import sequelize from '../config/database.js';
import User from './User.js';
import Location from './Location.js';
import Category from './Category.js';
import Property from './Property.js';
import PropertyImage from './PropertyImage.js';
import Amenity from './Amenity.js';
import PropertyAmenity from './PropertyAmenity.js';
import PropertyDocument from './PropertyDocument.js';
import Favorite from './Favorite.js';
import Inquiry from './Inquiry.js';
import ViewingAppointment from './ViewingAppointment.js';
import VerificationRequest from './VerificationRequest.js';
import Notification from './Notification.js';
import SavedSearch from './SavedSearch.js';
import Testimonial from './Testimonial.js';
import SiteSetting from './SiteSetting.js';
import SearchHistory from './SearchHistory.js';
import RecentlyViewed from './RecentlyViewed.js';
import AgentReview from './AgentReview.js';
import FavoriteAgent from './FavoriteAgent.js';
import Report from './Report.js';
import PropertyPriceHistory from './PropertyPriceHistory.js';
import SubscriptionPlan from './SubscriptionPlan.js';
import AgentSubscription from './AgentSubscription.js';
import PropertyPromotion from './PropertyPromotion.js';
import NeighborhoodCache from './NeighborhoodCache.js';

// User ↔ Property
User.hasMany(Property, { as: 'listings', foreignKey: 'ownerId' });
User.hasMany(Property, { as: 'agentListings', foreignKey: 'agentId' });
Property.belongsTo(User, { as: 'owner', foreignKey: 'ownerId' });
Property.belongsTo(User, { as: 'agent', foreignKey: 'agentId' });

// Location / Category
Location.hasMany(Property, { as: 'properties', foreignKey: 'locationId' });
Property.belongsTo(Location, { as: 'location', foreignKey: 'locationId' });
Category.hasMany(Property, { as: 'properties', foreignKey: 'categoryId' });
Property.belongsTo(Category, { as: 'category', foreignKey: 'categoryId' });

// Images
Property.hasMany(PropertyImage, { as: 'images', foreignKey: 'propertyId', onDelete: 'CASCADE' });
PropertyImage.belongsTo(Property, { as: 'property', foreignKey: 'propertyId' });

// Amenities
Property.belongsToMany(Amenity, {
  as: 'amenities',
  through: PropertyAmenity,
  foreignKey: 'propertyId',
  otherKey: 'amenityId',
});
Amenity.belongsToMany(Property, {
  as: 'properties',
  through: PropertyAmenity,
  foreignKey: 'amenityId',
  otherKey: 'propertyId',
});

// Documents
Property.hasMany(PropertyDocument, { as: 'documents', foreignKey: 'propertyId', onDelete: 'CASCADE' });
PropertyDocument.belongsTo(Property, { as: 'property', foreignKey: 'propertyId' });
User.hasMany(PropertyDocument, { as: 'uploadedDocuments', foreignKey: 'uploadedById' });
PropertyDocument.belongsTo(User, { as: 'uploader', foreignKey: 'uploadedById' });
VerificationRequest.hasMany(PropertyDocument, { as: 'documents', foreignKey: 'verificationRequestId' });
PropertyDocument.belongsTo(VerificationRequest, {
  as: 'verificationRequest',
  foreignKey: 'verificationRequestId',
});

// Favorites
User.hasMany(Favorite, { as: 'favorites', foreignKey: 'userId', onDelete: 'CASCADE' });
Favorite.belongsTo(User, { as: 'user', foreignKey: 'userId' });
Property.hasMany(Favorite, { as: 'favorites', foreignKey: 'propertyId', onDelete: 'CASCADE' });
Favorite.belongsTo(Property, { as: 'property', foreignKey: 'propertyId' });

// Inquiries
User.hasMany(Inquiry, { as: 'sentInquiries', foreignKey: 'userId' });
User.hasMany(Inquiry, { as: 'receivedInquiries', foreignKey: 'agentId' });
Property.hasMany(Inquiry, { as: 'inquiries', foreignKey: 'propertyId', onDelete: 'CASCADE' });
Inquiry.belongsTo(Property, { as: 'property', foreignKey: 'propertyId' });
Inquiry.belongsTo(User, { as: 'user', foreignKey: 'userId' });
Inquiry.belongsTo(User, { as: 'agent', foreignKey: 'agentId' });

// Viewing appointments
User.hasMany(ViewingAppointment, { as: 'viewingRequests', foreignKey: 'userId' });
User.hasMany(ViewingAppointment, { as: 'managedViewings', foreignKey: 'agentId' });
Property.hasMany(ViewingAppointment, { as: 'appointments', foreignKey: 'propertyId', onDelete: 'CASCADE' });
ViewingAppointment.belongsTo(Property, { as: 'property', foreignKey: 'propertyId' });
ViewingAppointment.belongsTo(User, { as: 'user', foreignKey: 'userId' });
ViewingAppointment.belongsTo(User, { as: 'agent', foreignKey: 'agentId' });

// Verification
Property.hasMany(VerificationRequest, {
  as: 'verificationRequests',
  foreignKey: 'propertyId',
  onDelete: 'CASCADE',
});
VerificationRequest.belongsTo(Property, { as: 'property', foreignKey: 'propertyId' });
VerificationRequest.belongsTo(User, { as: 'submitter', foreignKey: 'submittedById' });
VerificationRequest.belongsTo(User, { as: 'reviewer', foreignKey: 'reviewerId' });

// Notifications / saved searches / testimonials
User.hasMany(Notification, { as: 'notifications', foreignKey: 'userId', onDelete: 'CASCADE' });
Notification.belongsTo(User, { as: 'user', foreignKey: 'userId' });
User.hasMany(SavedSearch, { as: 'savedSearches', foreignKey: 'userId', onDelete: 'CASCADE' });
SavedSearch.belongsTo(User, { as: 'user', foreignKey: 'userId' });
User.hasMany(Testimonial, { as: 'testimonials', foreignKey: 'userId' });
Testimonial.belongsTo(User, { as: 'user', foreignKey: 'userId' });

// Discovery and recent history
User.hasMany(SearchHistory, { as: 'searchHistory', foreignKey: 'userId', onDelete: 'CASCADE' });
SearchHistory.belongsTo(User, { as: 'user', foreignKey: 'userId' });
User.hasMany(RecentlyViewed, { as: 'recentlyViewed', foreignKey: 'userId', onDelete: 'CASCADE' });
RecentlyViewed.belongsTo(User, { as: 'user', foreignKey: 'userId' });
Property.hasMany(RecentlyViewed, { as: 'recentViews', foreignKey: 'propertyId', onDelete: 'CASCADE' });
RecentlyViewed.belongsTo(Property, { as: 'property', foreignKey: 'propertyId' });

// Reviews, favourite agents and reports
User.hasMany(AgentReview, { as: 'reviewsWritten', foreignKey: 'userId' });
User.hasMany(AgentReview, { as: 'reviewsReceived', foreignKey: 'agentId' });
AgentReview.belongsTo(User, { as: 'author', foreignKey: 'userId' });
AgentReview.belongsTo(User, { as: 'agent', foreignKey: 'agentId' });
AgentReview.belongsTo(Property, { as: 'property', foreignKey: 'propertyId' });
User.hasMany(FavoriteAgent, { as: 'favoriteAgentLinks', foreignKey: 'userId', onDelete: 'CASCADE' });
FavoriteAgent.belongsTo(User, { as: 'user', foreignKey: 'userId' });
FavoriteAgent.belongsTo(User, { as: 'agent', foreignKey: 'agentId' });
Report.belongsTo(User, { as: 'reporter', foreignKey: 'reporterId' });
Report.belongsTo(User, { as: 'resolver', foreignKey: 'resolvedById' });

// Pricing and promotions
Property.hasMany(PropertyPriceHistory, { as: 'priceHistory', foreignKey: 'propertyId', onDelete: 'CASCADE' });
PropertyPriceHistory.belongsTo(Property, { as: 'property', foreignKey: 'propertyId' });
Property.hasMany(PropertyPromotion, { as: 'promotions', foreignKey: 'propertyId', onDelete: 'CASCADE' });
PropertyPromotion.belongsTo(Property, { as: 'property', foreignKey: 'propertyId' });
SubscriptionPlan.hasMany(AgentSubscription, { as: 'subscriptions', foreignKey: 'planId' });
AgentSubscription.belongsTo(SubscriptionPlan, { as: 'plan', foreignKey: 'planId' });
User.hasMany(AgentSubscription, { as: 'subscriptions', foreignKey: 'userId', onDelete: 'CASCADE' });
AgentSubscription.belongsTo(User, { as: 'user', foreignKey: 'userId' });

export {
  sequelize,
  User,
  Location,
  Category,
  Property,
  PropertyImage,
  Amenity,
  PropertyAmenity,
  PropertyDocument,
  Favorite,
  Inquiry,
  ViewingAppointment,
  VerificationRequest,
  Notification,
  SavedSearch,
  Testimonial,
  SiteSetting,
  SearchHistory,
  RecentlyViewed,
  AgentReview,
  FavoriteAgent,
  Report,
  PropertyPriceHistory,
  SubscriptionPlan,
  AgentSubscription,
  PropertyPromotion,
  NeighborhoodCache,
};
