const { DataTypes } = require('sequelize');
const { ALL_ROLES, ROLES } = require('../constants/roles');

module.exports = (sequelize) => {
  const User = sequelize.define('User', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
      allowNull: false
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
      validate: {
        notEmpty: { msg: 'Name is required' },
        len: { args: [2, 100], msg: 'Name must be between 2 and 100 characters' }
      }
    },
    email: {
      type: DataTypes.STRING(255),
      allowNull: false,
      unique: {
        name: 'users_email_unique',
        msg: 'Email address is already in use'
      },
      validate: {
        isEmail: { msg: 'Must be a valid email address' },
        notEmpty: { msg: 'Email is required' }
      }
    },
    phone: {
      type: DataTypes.STRING(20),
      allowNull: true,
      validate: {
        len: { args: [0, 20], msg: 'Phone number must not exceed 20 characters' }
      }
    },
    password: {
      type: DataTypes.STRING(255),
      allowNull: false,
      validate: {
        notEmpty: { msg: 'Password is required' }
      }
    },
    role: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: ROLES.CONSUMER,
      validate: {
        isIn: {
          args: [ALL_ROLES],
          msg: `Role must be one of: ${ALL_ROLES.join(', ')}`
        }
      }
    },
    refreshToken: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'refresh_token'
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
      field: 'is_active'
    },
    isVerified: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'is_verified'
    },
    location: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    idType: {
      type: DataTypes.STRING(30),
      allowNull: true,
      field: 'id_type'
    },
    idNumber: {
      type: DataTypes.STRING(100),
      allowNull: true,
      field: 'id_number'
    },
    idVerifiedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'id_verified_at'
    },
    deliveryAddress: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'delivery_address'
    },
    preferredSlot: {
      type: DataTypes.STRING(50),
      allowNull: true,
      field: 'preferred_slot'
    },
    businessName: {
      type: DataTypes.STRING(150),
      allowNull: true,
      field: 'business_name'
    },
    businessType: {
      type: DataTypes.STRING(50),
      allowNull: true,
      field: 'business_type'
    },
    gstNumber: {
      type: DataTypes.STRING(50),
      allowNull: true,
      field: 'gst_number'
    },
    village: {
      type: DataTypes.STRING(100),
      allowNull: true,
      field: 'village'
    },
    acres: {
      type: DataTypes.FLOAT,
      allowNull: true,
      field: 'acres'
    },
    farmingType: {
      type: DataTypes.STRING(50),
      allowNull: true,
      field: 'farming_type'
    }
  }, {
    tableName: 'users',
    timestamps: true,
    underscored: true
  });

  // Ensure sensitive credentials are never leaked in serialized responses
  User.prototype.toJSON = function () {
    const values = { ...this.get() };
    delete values.password;
    delete values.refreshToken;
    return values;
  };

  return User;
};
