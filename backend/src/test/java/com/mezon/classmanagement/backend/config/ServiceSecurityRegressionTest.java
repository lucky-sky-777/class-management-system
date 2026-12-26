package com.mezon.classmanagement.backend.config;

import com.mezon.classmanagement.backend.common.security.ClassSecurity;
import com.mezon.classmanagement.backend.common.security.TokenSecurity;
import com.mezon.classmanagement.backend.common.security.TopicAccess;
import com.mezon.classmanagement.backend.common.security.authority.ClassRole;
import com.mezon.classmanagement.backend.domain.auth.service.AuthService;
import com.mezon.classmanagement.backend.domain.auth.service.JwtService;
import com.mezon.classmanagement.backend.domain.auth.service.UserService;
import com.mezon.classmanagement.backend.domain.classuser.dto.CreateClassUserRequestDto;
import com.mezon.classmanagement.backend.domain.classuser.service.ClassUserService;
import com.mezon.classmanagement.backend.domain.directory.service.DirectoryService;
import com.mezon.classmanagement.backend.domain.document.service.DocumentService;
import com.mezon.classmanagement.backend.domain.documentaction.document_view.repository.DocumentViewRepository;
import com.mezon.classmanagement.backend.domain.documentaction.document_view.service.DocumentViewService;
import com.mezon.classmanagement.backend.domain.friend.following.service.FollowingService;
import com.mezon.classmanagement.backend.domain.history.search_history.repository.SearchHistoryRepository;
import com.mezon.classmanagement.backend.domain.history.search_history.service.SearchHistoryService;
import com.mezon.classmanagement.backend.domain.interest.service.InterestService;
import com.mezon.classmanagement.backend.domain.interest.topic.service.TopicService;
import com.mezon.classmanagement.backend.infrastructure.document_tag.tag.service.TagService;
import com.mezon.classmanagement.backend.domain.rag.service.RagService;
import com.mezon.classmanagement.backend.domain.search.service.SearchService;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.context.annotation.AnnotationConfigApplicationContext;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.core.Authentication;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.*;

class ServiceSecurityRegressionTest {
	@Configuration
	@EnableMethodSecurity
	static class Security {}

	private final AnnotationConfigApplicationContext context = new AnnotationConfigApplicationContext();
	private final ClassSecurity classes = mock(ClassSecurity.class);
	private final SearchHistoryRepository history = mock(SearchHistoryRepository.class);
	private final DocumentViewRepository documentViews = mock(DocumentViewRepository.class);

	@BeforeEach
	void init() {
		var auth = mock(AuthService.class);
		var jwt = mock(JwtService.class);
		var principal = mock(Authentication.class);
		when(auth.getAuthentication()).thenReturn(principal);
		when(jwt.extractUserIdFromAuthentication(principal)).thenReturn(7L);
		context.register(Security.class);
		context.registerBean("TokenSecurity", TokenSecurity.class, () -> new TokenSecurity(auth, jwt, null));
		context.registerBean("ClassSecurity", ClassSecurity.class, () -> classes);
		context.registerBean("TopicAccess", TopicAccess.class, () -> new TopicAccess(java.util.Set.of(8L), auth, jwt));
		context.registerBean(UserService.class, () -> new UserService(null, null, null));
		context.registerBean(ClassUserService.class, () -> new ClassUserService(null, null, null, null, null));
		context.registerBean(DirectoryService.class, () -> new DirectoryService(null, null, null, null, null, null, null));
		context.registerBean(DocumentService.class, () -> new DocumentService(null, null, null, null, null, null, null));
		context.registerBean(DocumentViewService.class, () -> new DocumentViewService(documentViews, null));
		context.registerBean(InterestService.class, () -> new InterestService(null, null));
		context.registerBean(TopicService.class, () -> new TopicService(null, null));
		context.registerBean(TagService.class, () -> new TagService(null, null, null, null, null, null));
		context.registerBean(FollowingService.class, () -> new FollowingService(null, null, null, null, null, null));
		context.registerBean(SearchHistoryService.class, () -> new SearchHistoryService(history, null));
		context.registerBean(SearchService.class, () -> new SearchService(null, null, null, null, null));
		context.registerBean(RagService.class, () -> new RagService(null, null, null, null));
		context.refresh();
	}

	@AfterEach
	void close() {
		context.close();
	}

	@Test
	void onlyCatalogManagersMayChangeTags() {
		var tags = context.getBean(TagService.class);
		assertThrows(AccessDeniedException.class, () -> tags.create("tag"));
		assertThrows(AccessDeniedException.class, () -> tags.delete(1L));
	}

	@Test
	void onlyAuthenticatedOwnerCanDeleteSearchHistory() {
		var service = context.getBean(SearchHistoryService.class);
		assertThrows(AccessDeniedException.class, () -> service.deleteAll(8L));
		assertThrows(AccessDeniedException.class, () -> service.deleteOne(8L, 22L));
		verifyNoInteractions(history);
		service.deleteAll(7L);
		verify(history).deleteAllByUser_Id(7L);
	}

	@Test
	void personalOperationsRequireTheAuthenticatedActor() {
		assertThrows(AccessDeniedException.class, () -> context.getBean(UserService.class).update(8L, null));
		assertThrows(AccessDeniedException.class, () -> context.getBean(InterestService.class).getUserInterests(8L));
		assertThrows(AccessDeniedException.class, () -> context.getBean(TopicService.class).deleteTopic(1L));
		assertThrows(AccessDeniedException.class, () -> context.getBean(FollowingService.class).follow(8L, 9L));
	}

	@Test
	void onlyAuthenticatedOwnerCanReadRecentViewedDocuments() {
		var service = context.getBean(DocumentViewService.class);
		assertThrows(AccessDeniedException.class, () -> service.getRecentDocumentsByUser(8L, 6));
		verifyNoInteractions(documentViews);
		service.getRecentDocumentsByUser(7L, 6);
		verify(documentViews).findRecentDocumentsByCreatorId(7L, 6);
	}

	@Test
	void membershipAndRoleChangesRequireIndependentGrants() {
		var service = context.getBean(ClassUserService.class);
		var request = CreateClassUserRequestDto.builder().userId(8L).build();
		assertThrows(AccessDeniedException.class, () -> service.createClassUser(3L, request, ClassRole.CLASS_MEMBER));
		verify(classes).canAddMember(3L, 8L, ClassRole.CLASS_MEMBER);
		assertThrows(AccessDeniedException.class, () -> service.createClassUser(3L, request, ClassRole.CLASS_MEMBER, 7L));
		verify(classes, times(2)).canAddMember(3L, 8L, ClassRole.CLASS_MEMBER);
		assertThrows(AccessDeniedException.class, () -> service.deleteClassUser(3L, 8L));
		verify(classes).canRemoveMember(3L, 8L);
		assertThrows(AccessDeniedException.class, () -> service.updateClassUserRoleAndPermission(3L, 8L, null));
		verify(classes).canManageAuthority(3L, 8L, null);
	}

	@Test
	void contentServicesRequireCurrentActorAndScope() {
		var documents = context.getBean(DocumentService.class);
		var directories = context.getBean(DirectoryService.class);
		assertThrows(AccessDeniedException.class, () -> documents.get(8L, 5L));
		assertThrows(AccessDeniedException.class, () -> documents.getPreviewUrl(8L, 5L));
		assertThrows(AccessDeniedException.class, () -> documents.update(8L, 5L, null));
		assertThrows(AccessDeniedException.class, () -> documents.deleteById(8L, 5L));
		assertThrows(AccessDeniedException.class, () -> directories.update(3L, 4L, 8L, null));
		assertThrows(AccessDeniedException.class, () -> directories.delete(3L, 4L, 8L));
		verifyNoInteractions(classes);
		assertThrows(AccessDeniedException.class, () -> documents.create(7L, 3L, 4L, null));
		assertThrows(AccessDeniedException.class, () -> documents.delete(7L, 3L, 4L, null));
		assertThrows(AccessDeniedException.class, () -> documents.getList(7L, 4L));
		assertThrows(AccessDeniedException.class, () -> directories.getList(3L));
		assertThrows(AccessDeniedException.class, () -> directories.create(3L, 7L, null));
		verify(classes, times(2)).everyoneInClass(3L);
		verify(classes).canViewDirectory(4L);
		verify(classes).canViewClass(3L);
		verify(classes).manageDirectory(3L);
	}

	@Test
	void retrievalRequiresScopeBeforeCallingModels() {
		assertThrows(AccessDeniedException.class, () -> context.getBean(SearchService.class)
				.searchForUser(7L, "query", 3L, 4L, null, null, 5, null));
		assertThrows(AccessDeniedException.class, () -> context.getBean(RagService.class)
				.askInDocument(7L, 3L, 4L, "question", false));
		verify(classes).canSearch(3L, 4L, null);
		verify(classes).canViewDocumentInClass(3L, 4L);
	}
}
