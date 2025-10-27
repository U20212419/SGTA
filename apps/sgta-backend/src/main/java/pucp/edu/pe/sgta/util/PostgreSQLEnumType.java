package pucp.edu.pe.sgta.util;

import org.hibernate.engine.spi.SharedSessionContractImplementor;
import org.hibernate.usertype.UserType;

import java.io.Serializable;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Types;

public class PostgreSQLEnumType implements UserType<EstadoExposicion> {

    @Override
    public int getSqlType() {
        return Types.OTHER;
    }

    @Override
    public Class<EstadoExposicion> returnedClass() {
        return EstadoExposicion.class;
    }

    @Override
    public boolean equals(EstadoExposicion x, EstadoExposicion y) {
        return x == y;
    }

    @Override
    public int hashCode(EstadoExposicion x) {
        return x == null ? 0 : x.hashCode();
    }

    @Override
    public EstadoExposicion nullSafeGet(ResultSet rs, int position, SharedSessionContractImplementor session, Object owner) throws SQLException {
        String value = rs.getString(position);
        if (value == null) {
            return null;
        }
        return EstadoExposicion.valueOf(value.toUpperCase());
    }

    @Override
    public void nullSafeSet(PreparedStatement st, EstadoExposicion value, int index, SharedSessionContractImplementor session) throws SQLException {
        if (value == null) {
            st.setNull(index, Types.OTHER);
        } else {
            st.setObject(index, value.name().toLowerCase(), Types.OTHER);
        }
    }

    @Override
    public EstadoExposicion deepCopy(EstadoExposicion value) {
        return value;
    }

    @Override
    public boolean isMutable() {
        return false;
    }

    @Override
    public Serializable disassemble(EstadoExposicion value) {
        return value;
    }

    @Override
    public EstadoExposicion assemble(Serializable cached, Object owner) {
        return (EstadoExposicion) cached;
    }

    @Override
    public EstadoExposicion replace(EstadoExposicion detached, EstadoExposicion managed, Object owner) {
        return detached;
    }
}
