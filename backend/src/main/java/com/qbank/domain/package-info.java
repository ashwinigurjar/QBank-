@FilterDef(
    name = "clientIdFilter",
    parameters = @ParamDef(name = "clientId", type = org.hibernate.type.descriptor.java.UUIDJavaType.class)
)
package com.qbank.domain;

import org.hibernate.annotations.FilterDef;
import org.hibernate.annotations.ParamDef;
