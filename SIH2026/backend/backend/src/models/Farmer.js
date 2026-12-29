const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Farmer = sequelize.define('Farmer', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
      allowNull: false
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: true,
      field: 'user_id',
      references: {
        model: 'users',
        key: 'id'
      }
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    location: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    state: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    district: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    phone: {
      type: DataTypes.STRING(20),
      allowNull: true
    },
    experienceYears: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      field: 'experience_years'
    },
    farmSize: {
      type: DataTypes.STRING(50),
      allowNull: true,
      field: 'farm_size'
    },
    crops: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    rating: {
      type: DataTypes.FLOAT,
      defaultValue: 5.0
    },
    isVerified: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'is_verified'
    },
    village: {
      type: DataTypes.STRING(100),
      allowNull: true,
      field: 'village'
    },
    farmingType: {
      type: DataTypes.STRING(50),
      allowNull: true,
      field: 'farming_type'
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
    }
  }, {
    tableName: 'farmers',
    timestamps: true,
    underscored: true
  });

  return Farmer;
};
